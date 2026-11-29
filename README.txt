PARK-SHIELD — Citizen Parking Finder with interactive map

RUN IN VS CODE
1. Extract parkshield_live_map.zip.
2. Open the extracted parkshield_live_map folder in VS Code.
3. Open Terminal > New Terminal.
4. Run: npm install
5. Run: npm run dev
6. Open the Local URL shown in the terminal (usually http://localhost:5173).

MAP FEATURES
- Interactive OpenStreetMap with zoom and drag.
- Parking markers around Puducherry.
- Search map button: type "Nehru St" and click Search map to locate the street.
- The parking list search also filters parking names/areas.

IMPORTANT
- Parking locations/coordinates, availability, capacities and prices are illustrative demo data and must be verified before real-world use.
- Street search uses the OpenStreetMap Nominatim search endpoint only when the user submits a search. Please follow its usage policy.
- A real live parking availability feed requires a trusted parking operator/API; this demo does not connect to one.
