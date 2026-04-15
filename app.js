const bookingForm = document.getElementById("bookingForm");
const result = document.getElementById("result");

const fareByBusType = {
  Normal: 450,
  "AC Sleeper": 700,
  Luxury: 950,
};

function showMessage(message, isError) {
  result.textContent = message;
  result.style.background = isError ? "#fef2f2" : "#eef6ff";
  result.style.borderColor = isError ? "#fecaca" : "#bfdbfe";
}

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const fromCity = document.getElementById("fromCity").value.trim();
  const toCity = document.getElementById("toCity").value.trim();
  const travelDate = document.getElementById("travelDate").value;
  const seats = Number(document.getElementById("seats").value);
  const busType = document.getElementById("busType").value;

  if (!name || !fromCity || !toCity || !travelDate || !seats || !busType) {
    showMessage("Please fill all booking details.", true);
    return;
  }

  if (fromCity.toLowerCase() === toCity.toLowerCase()) {
    showMessage("From City and To City cannot be the same.", true);
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selectedDate = new Date(travelDate);
  if (selectedDate < today) {
    showMessage("Please choose today or a future travel date.", true);
    return;
  }

  const totalFare = fareByBusType[busType] * seats;
  showMessage(
    `Booking Confirmed! ${name}, your ${busType} bus from ${fromCity} to ${toCity} on ${travelDate} for ${seats} seat(s) is booked. Total Fare: Rs ${totalFare}.`,
    false
  );

  bookingForm.reset();
});

const revealElements = document.querySelectorAll(".reveal");
const currentStopSelect = document.getElementById("currentStop");
const timelineStops = document.querySelectorAll(".timeline-stop");
const routeStatus = document.getElementById("routeStatus");
const rateTableBody = document.getElementById("rateTableBody");
const totalRateSummary = document.getElementById("totalRateSummary");

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

revealElements.forEach((element) => {
  revealObserver.observe(element);
});

function updateRoutePlan() {
  if (!currentStopSelect || !routeStatus || timelineStops.length === 0) {
    return;
  }

  const routeOrder = Array.from(timelineStops).map((stop) => stop.dataset.stop);
  const currentStop = currentStopSelect.value;
  const currentIndex = routeOrder.indexOf(currentStop);
  const nextStop = currentIndex < routeOrder.length - 1 ? routeOrder[currentIndex + 1] : null;

  timelineStops.forEach((stop, index) => {
    stop.classList.remove("done", "current", "upcoming");
    if (index < currentIndex) {
      stop.classList.add("done");
    } else if (index === currentIndex) {
      stop.classList.add("current");
    } else {
      stop.classList.add("upcoming");
    }
  });

  routeStatus.textContent = nextStop
    ? `Bus reached ${currentStop}. Next stop: ${nextStop}.`
    : "Bus has reached Nashik. Journey completed.";
}

if (currentStopSelect) {
  currentStopSelect.addEventListener("change", updateRoutePlan);
  updateRoutePlan();
}

function renderRatePlan() {
  if (!rateTableBody || !totalRateSummary) {
    return;
  }

  const pricePerKm = 2;
  const stationSegments = [
    { from: "Jodhpur", to: "Pali", km: 70 },
    { from: "Pali", to: "Sirohi", km: 126 },
    { from: "Sirohi", to: "Palanpur", km: 80 },
    { from: "Palanpur", to: "Ahmedabad", km: 140 },
    { from: "Ahmedabad", to: "Vadodara", km: 110 },
    { from: "Vadodara", to: "Surat", km: 150 },
    { from: "Surat", to: "Dhule", km: 230 },
    { from: "Dhule", to: "Malegaon", km: 55 },
    { from: "Malegaon", to: "Nashik", km: 105 },
  ];

  let totalDistance = 0;
  let cumulativeFare = 0;

  stationSegments.forEach((segment) => {
    totalDistance += segment.km;
    const segmentFare = segment.km * pricePerKm;
    cumulativeFare += segmentFare;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${segment.from}</td>
      <td>${segment.to}</td>
      <td>${segment.km}</td>
      <td>${segmentFare}</td>
      <td>${cumulativeFare}</td>
    `;
    rateTableBody.appendChild(row);
  });

  totalRateSummary.textContent = `Total Distance: ${totalDistance} km | Total Fare (Jodhpur to Nashik): Rs ${cumulativeFare} at Rs ${pricePerKm}/km`;
}

renderRatePlan();
