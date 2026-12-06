import React from "react";
import './HistoryGrid.css';
import { getCityNameFromIATA } from "../../utils/iataToCountryCode";

const HistoryGrid = ({ travels = [], formatDate }) => {
  // Filtrar viajes para mostrar solo una card por ciudad de destino
  const uniqueCityTravels = travels.reduce((acc, travel) => {
    const cityKey = travel.destination?.iata || travel.destination?.name;
    if (!cityKey) return acc;

    // Si ya existe un viaje para esta ciudad, mantener el más reciente
    if (acc.has(cityKey)) {
      const existingTravel = acc.get(cityKey);
      const existingDate = new Date(existingTravel.departureDate);
      const newDate = new Date(travel.departureDate);

      if (newDate > existingDate) {
        acc.set(cityKey, travel);
      }
    } else {
      acc.set(cityKey, travel);
    }

    return acc;
  }, new Map());

  const filteredTravels = Array.from(uniqueCityTravels.values());

  return (
    <div className="history-grid-container">
      <div className="history-grid">
        {filteredTravels.map((viaje) => (
          <div className="history-card" key={viaje._id}>
            <div className="history-card-info">
              <span className="history-card-city">{getCityNameFromIATA(viaje.destination?.iata) || viaje.destination?.name || ""}</span>
              <span className="history-card-date">
                {formatDate(viaje.departureDate)}
                {viaje.returnDate ? ` - ${formatDate(viaje.returnDate)}` : ""}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryGrid;