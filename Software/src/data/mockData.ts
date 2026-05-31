export const MOCK_LOCATION = { lat: 22.5726, lng: 88.3639 }; // Kolkata

export const MOCK_RIDER = {
  id: "RR-2024-027",
  name: "Arjun Sharma",
  age: 27,
  bloodGroup: "B+",
  allergy: "Penicillin",
  existingDiseases: "None",
  currentMedicines: "None",
  pastSurgeries: "None",
  emergencyContactName: "Priya Sharma",
  emergencyContactPhone: "98765-43210",
  insurance: "Not provided",
};

export const MOCK_HOSPITALS = [
  { id: "h1", name: "Apollo Trauma Centre", lat: 22.5800, lng: 88.3700, distance: 1.2, eta: 4, traumaCapable: true, status: "Available", contact: "033-2345-6789" },
  { id: "h2", name: "City Emergency Hospital", lat: 22.5600, lng: 88.3500, distance: 2.1, eta: 7, traumaCapable: true, status: "Available", contact: "033-2345-1111" },
  { id: "h3", name: "Lifeline Hospital", lat: 22.5900, lng: 88.3900, distance: 3.4, eta: 11, traumaCapable: false, status: "Busy", contact: "033-2345-2222" },
];

export const MOCK_POLICE_STATIONS = [
  { id: "p1", name: "Central Police Station", lat: 22.5750, lng: 88.3600, distance: 0.8, eta: 3, status: "Standby", contact: "033-1234-5678" },
  { id: "p2", name: "Lake Police Station", lat: 22.5600, lng: 88.3700, distance: 1.5, eta: 5, status: "Standby", contact: "033-1234-9999" },
  { id: "p3", name: "Highway Patrol Control", lat: 22.5500, lng: 88.3900, distance: 3.2, eta: 9, status: "Standby", contact: "033-1234-8888" },
];

export const MOCK_PATROLS = [
  { id: "patrol1", name: "Patrol P1", lat: 22.5710, lng: 88.3610, distance: 0.3, eta: 1, status: "Available", recommended: true },
  { id: "patrol2", name: "Patrol P2", lat: 22.5800, lng: 88.3550, distance: 0.9, eta: 3, status: "Available", recommended: false },
  { id: "patrol3", name: "Patrol P3", lat: 22.5550, lng: 88.3750, distance: 1.8, eta: 6, status: "On Duty", recommended: false },
];

export const MOCK_AMBULANCES = [
  { id: "a1", name: "Ambulance A1", lat: 22.5740, lng: 88.3650, distance: 0.6, eta: 2, contact: "108", status: "Available" },
  { id: "a2", name: "Ambulance A2", lat: 22.5650, lng: 88.3550, distance: 1.4, eta: 5, contact: "112", status: "Available" },
];

export const MOCK_HELPERS = [
  { id: "helper1", name: "Helper H1", type: "Car", distance: 300, lat: 22.5720, lng: 88.3620, status: "Notified" },
  { id: "helper2", name: "Helper H2", type: "Bike", distance: 450, lat: 22.5740, lng: 88.3610, status: "Accepted" },
  { id: "helper3", name: "Helper H3", type: "Car", distance: 600, lat: 22.5700, lng: 88.3680, status: "Unavailable" },
];

export const MOCK_TOWING = [
  { id: "t1", name: "FastTow Service", lat: 22.5760, lng: 88.3670, distance: 0.5, eta: 5, contact: "98301-11111", status: "Available" },
  { id: "t2", name: "Highway Rescue Tow", lat: 22.5820, lng: 88.3580, distance: 1.2, eta: 8, contact: "98302-22222", status: "Available" },
  { id: "t3", name: "Quick Bike Rescue", lat: 22.5580, lng: 88.3720, distance: 2.0, eta: 12, contact: "98303-33333", status: "Available" },
];

export const MOCK_PUNCTURE = [
  { id: "pu1", name: "Roadside Tyre Fix", lat: 22.5710, lng: 88.3660, distance: 0.3, eta: 1, contact: "98304-44444", open: "24/7" },
  { id: "pu2", name: "Quick Puncture Care", lat: 22.5660, lng: 88.3600, distance: 0.8, eta: 3, contact: "98305-55555", open: "8am-10pm" },
];

export const MOCK_SERVICE_CENTRES = [
  { id: "sc1", name: "Hero Service Centre", lat: 22.5830, lng: 88.3620, distance: 1.1, eta: 6, contact: "98306-66666", speciality: "Hero bikes" },
  { id: "sc2", name: "Honda Bike Service", lat: 22.5600, lng: 88.3780, distance: 1.8, eta: 9, contact: "98307-77777", speciality: "Honda bikes" },
  { id: "sc3", name: "Local Garage", lat: 22.5750, lng: 88.3620, distance: 0.4, eta: 2, contact: "98308-88888", speciality: "All brands", open: "24/7" },
];

export const MOCK_BLACKSPOTS = [
  { id: "bs1", lat: 22.5780, lng: 88.3610, accidents: 5 },
  { id: "bs2", lat: 22.5680, lng: 88.3680, accidents: 8 },
  { id: "bs3", lat: 22.5700, lng: 88.3550, accidents: 3 },
];
