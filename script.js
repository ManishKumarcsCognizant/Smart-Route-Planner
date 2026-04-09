const routeForm = document.getElementById("routeForm");
const clearBtn = document.getElementById("clearBtn");
const statusText = document.getElementById("status");
const routesList = document.getElementById("routesList");

const sourceText = document.getElementById("sourceText");
const destinationText = document.getElementById("destinationText");
const distanceText = document.getElementById("distanceText");
const timeText = document.getElementById("timeText");


function formatDistance(meters) {
  if (meters < 1000) return `${meters.toFixed(0)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours} hr ${minutes} min`;
  }
  return `${minutes} min`;
}

async function geocodePlace(place) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(place)}`;

  const response = await fetch(url, {
    headers: {
      "Accept-Language": "en"
    }
  });

  if (!response.ok) {
    throw new Error("Unable to connect to geocoding service.");
  }

  const data = await response.json();

  console.log(data);

  if (!data.length) {
    throw new Error(`Place not found: ${place}`);
  }

  return {
    lat: parseFloat(data[0].lat),
    lon: parseFloat(data[0].lon),
    displayName: data[0].display_name
  };
}

async function getRoutes(sourceCoords, destCoords) {
  const url = `https://router.project-osrm.org/route/v1/driving/${sourceCoords.lon},${sourceCoords.lat};${destCoords.lon},${destCoords.lat}?overview=full&geometries=geojson&alternatives=true&steps=false`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to connect to routing service.");
  }

  const data = await response.json();

  if (!data.routes || !data.routes.length) {
    throw new Error("No route found between the selected locations.");
  }

  return data.routes;
}


function resetSummary() {
  sourceText.textContent = "-";
  destinationText.textContent = "-";
  distanceText.textContent = "-";
  timeText.textContent = "-";
  routesList.innerHTML = '<p class="empty-routes">No paths shown yet.</p>';
}

routeForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const sourceInput = document.getElementById("source").value.trim();
  const destinationInput = document.getElementById("destination").value.trim();

  if (!sourceInput || !destinationInput) {
    alert("Please enter both source and destination.");
    return;
  }

  try {
    routesList.innerHTML = '<p class="empty-routes">Loading...</p>';

    const sourceCoords = await geocodePlace(sourceInput);
    const destCoords = await geocodePlace(destinationInput);

    console.log(sourceCoords);
    console.log(destCoords);

    const routes = await getRoutes(sourceCoords, destCoords);
    sourceText.textContent = sourceInput;
    destinationText.textContent = destinationInput;
    distanceText.textContent = formatDistance(routes[0].distance);
    timeText.textContent = formatDuration(routes[0].duration);

  } catch (error) {
    console.error(error);
    resetSummary();
  }
});

clearBtn.addEventListener("click", () => {
  document.getElementById("source").value = "";
  document.getElementById("destination").value = "";
  resetSummary();
  map.setView([28.6139, 77.2090], 12);
});
