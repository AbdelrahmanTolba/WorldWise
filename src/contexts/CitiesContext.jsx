import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import { db } from "../../firebase/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { useAuth } from "./AuthContext";

const CitiesContext = createContext();

const intialState = {
  cities: [],
  isLoading: false,
  currentCity: {},
  error: "",
};

function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true, error: "" };
    case "cities/loaded":
      return { ...state, isLoading: false, cities: action.payload };
    case "cities/cleared":
      return { ...state, isLoading: false, cities: [], currentCity: {} };
    case "city/loaded":
      return { ...state, isLoading: false, currentCity: action.payload };
    case "city/created":
      return {
        ...state,
        isLoading: false,
        cities: [...state.cities, action.payload],
        currentCity: action.payload,
      };
    case "city/deleted":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.filter((city) => city.id !== action.payload),
        currentCity: {},
      };
    case "rejected":
      return { ...state, isLoading: false, error: action.payload };
    case "error/cleared":
      return { ...state, error: "" };
    default:
      throw new Error("Unknown action type");
  }
}

function CitiesProvider({ children }) {
  const [{ cities, isLoading, currentCity, error }, dispatch] = useReducer(
    reducer,
    intialState
  );
  const { user, isAuth, isInitializing } = useAuth();
  const uid = user?.uid ?? null;

  const fetchCities = useCallback(
    async function fetchCities() {
      if (!uid) return;
      dispatch({ type: "loading" });
      try {
        const citiesQuery = query(
          collection(db, "cities"),
          where("uid", "==", uid)
        );
        const data = await getDocs(citiesQuery);
        const citiesList = data.docs.map((cityDoc) => ({
          ...cityDoc.data(),
          id: cityDoc.id,
        }));
        dispatch({ type: "cities/loaded", payload: citiesList });
      } catch (err) {
        dispatch({
          type: "rejected",
          payload: "There was an error loading your cities.",
        });
      }
    },
    [uid]
  );

  useEffect(
    function () {
      if (isInitializing) return;
      if (!isAuth) {
        dispatch({ type: "cities/cleared" });
        return;
      }
      fetchCities();
    },
    [isAuth, isInitializing, fetchCities]
  );

  const getCity = useCallback(
    async function getCity(id) {
      if (!uid) return;
      if (id === currentCity.id) return;
      dispatch({ type: "loading" });
      try {
        const citySnapShot = await getDoc(doc(db, "cities", id));
        if (!citySnapShot.exists()) {
          dispatch({ type: "rejected", payload: "That city no longer exists." });
          return;
        }
        dispatch({
          type: "city/loaded",
          payload: { ...citySnapShot.data(), id: citySnapShot.id },
        });
      } catch (err) {
        dispatch({
          type: "rejected",
          payload: "There was an error loading the city.",
        });
      }
    },
    [currentCity.id, uid]
  );

  const createCity = useCallback(async function createCity(newCity) {
    if (!uid) {
      dispatch({
        type: "rejected",
        payload: "You need to be signed in to add a city.",
      });
      return false;
    }
    dispatch({ type: "loading" });
    try {
      const docRef = await addDoc(collection(db, "cities"), {
        ...newCity,
        uid,
      });
      dispatch({
        type: "city/created",
        payload: { ...newCity, id: docRef.id, uid },
      });
      return true;
    } catch (err) {
      dispatch({
        type: "rejected",
        payload: "There was an error saving the city. Please try again.",
      });
      return false;
    }
  }, [uid]);

  const deleteCity = useCallback(async function deleteCity(id) {
    dispatch({ type: "loading" });
    try {
      await deleteDoc(doc(db, "cities", id));
      dispatch({ type: "city/deleted", payload: id });
    } catch (err) {
      dispatch({
        type: "rejected",
        payload: "There was an error deleting the city.",
      });
    }
  }, []);

  const clearError = useCallback(function clearError() {
    dispatch({ type: "error/cleared" });
  }, []);

  const value = useMemo(
    function () {
      return {
        cities,
        isLoading,
        currentCity,
        error,
        clearError,
        getCity,
        createCity,
        deleteCity,
      };
    },
    [
      cities,
      isLoading,
      currentCity,
      error,
      clearError,
      getCity,
      createCity,
      deleteCity,
    ]
  );

  return (
    <CitiesContext.Provider value={value}>{children}</CitiesContext.Provider>
  );
}

function useCities() {
  const context = useContext(CitiesContext);
  if (context === undefined)
    throw new Error("CitiesContext was used outside the CitiesProvider");
  return context;
}

export { CitiesProvider, useCities };
