import CityItem from "./CityItem";
import styles from "./CityList.module.css";
import Spinner from "./Spinner";
import Message from "./Message";
import ErrorMessage from "./ErrorMessage";
import { useCities } from "../contexts/CitiesContext";

function CityList() {
  const { isLoading, cities } = useCities();

  if (isLoading) return <Spinner />;

  if (!cities.length)
    return (
      <>
        <ErrorMessage />
        <Message message="Add your first city by clicking on a city on the map" />
      </>
    );

  return (
    <>
      <ErrorMessage />
      <ul className={styles.cityList}>
        {cities.map((city) => (
          <CityItem city={city} key={city.id} />
        ))}
      </ul>
    </>
  );
}

export default CityList;
