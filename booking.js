
const tripType = document.getElementById("tripType");
const returnBox = document.getElementById("returnBox");
const returnDate = document.getElementById("returnDate");

const departure = document.getElementById("departure");
const arrival = document.getElementById("arrival");
const travelClass = document.getElementById("travelClass");

const adults = document.getElementById("adults");
const children = document.getElementById("children");

const distanceText = document.getElementById("distance");
const passengerText = document.getElementById("passengerCount");
const fareText = document.getElementById("totalFare");

const distanceInput = document.getElementById("distanceInput");
const fareInput = document.getElementById("fareInput");

const form = document.getElementById("bookingForm");
const message = document.getElementById("message");

const cities = {
    "Islamabad": [33.6844, 73.0479],
    "Karachi": [24.8607, 67.0011],
    "Lahore": [31.5204, 74.3587],
    "Multan": [30.1575, 71.5249],
    "Faisalabad": [31.4504, 73.1350],
    "Peshawar": [34.0151, 71.5249],
    "Quetta": [30.1798, 66.9750],
    "Dubai": [25.2048, 55.2708],
    "London": [51.5072, -0.1276],
    "Toronto": [43.6532, -79.3832],
    "New York": [40.7128, -74.0060],
    "Paris": [48.8566, 2.3522],
    "Istanbul": [41.0082, 28.9784],
    "Doha": [25.2854, 51.5310],
    "Riyadh": [24.7136, 46.6753]
};

const classRates = {
    "Economy": 12,
    "Business": 25,
    "First Class": 40
};

function getDistance(city1, city2) {
    if (!cities[city1] || !cities[city2]) {
        return 0;
    }

    const toRad = value => value * Math.PI / 180;

    const lat1 = toRad(cities[city1][0]);
    const lon1 = toRad(cities[city1][1]);
    const lat2 = toRad(cities[city2][0]);
    const lon2 = toRad(cities[city2][1]);

    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;

    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(dLon / 2) ** 2;

    return Math.round(6371 * 2 *
        Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function calculateFare() {
    const from = departure.value;
    const to = arrival.value;

    if (!from || !to || from === to) {
        distanceText.textContent = "0";
        passengerText.textContent = "0";
        fareText.textContent = "0";
        distanceInput.value = "0";
        fareInput.value = "0";
        return;
    }

    const distance = getDistance(from, to);
    const totalPassengers = Number(adults.value) +
                            Number(children.value);

    const rate = classRates[travelClass.value];
    const fare = distance * rate * totalPassengers;

    distanceText.textContent = distance.toLocaleString();
    passengerText.textContent = totalPassengers;
    fareText.textContent = fare.toLocaleString();

    distanceInput.value = distance;
    fareInput.value = fare;
}

function updateTripType() {
    if (tripType.value === "Round Trip") {
        returnBox.style.display = "flex";
        returnDate.required = true;
    } else {
        returnBox.style.display = "none";
        returnDate.required = false;
        returnDate.value = "";
    }
}

[departure, arrival, travelClass, adults, children]
    .forEach(item => item.addEventListener("change", calculateFare));

tripType.addEventListener("change", updateTripType);

form.addEventListener("submit", function(event) {
    event.preventDefault();

    message.textContent = "";
    message.style.color = "white";

    if (departure.value === arrival.value) {
        message.style.color = "#ffcccc";
        message.textContent = "Departure and arrival cities must be different.";
        return;
    }

    if (Number(adults.value) + Number(children.value) < 1) {
        message.textContent = "Please select at least one passenger.";
        return;
    }

    if (tripType.value === "Round Trip" &&
        returnDate.value < document.getElementById("departureDate").value) {
        message.textContent = "Return date cannot be before departure date.";
        return;
    }

    calculateFare();

    const passengerName = form.elements["full_name"].value;
    const fare = fareText.textContent;

    const confirmed = confirm(
        "Please review your booking:\n\n" +
        "Passenger: " + passengerName + "\n" +
        "From: " + departure.value + "\n" +
        "To: " + arrival.value + "\n" +
        "Class: " + travelClass.value + "\n" +
        "Estimated Fare: PKR " + fare + "\n\n" +
        "Do you want to confirm this booking?"
    );

    if (!confirmed) {
        return;
    }

    const formData = new FormData(form);

    fetch("save_booking.php", {
        method: "POST",
        body: formData
    })
    .then(response => response.text())
    .then(result => {
        message.textContent = result;
        message.style.color = "#d7ffda";

        if (result.includes("successful")) {
            form.reset();
            updateTripType();
            calculateFare();
        }
    })
    .catch(() => {
        message.style.color = "#ffcccc";
        message.textContent = "Something went wrong. Please try again.";
    });
});

updateTripType();
calculateFare();
