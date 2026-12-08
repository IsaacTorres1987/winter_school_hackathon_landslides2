# Team 1: notes from Keynote I, and next steps

**Team 1:** Isaac da Silva Torres · Krista van Zandwijk · Lina Morkunaite · Mihajlo Katic
**Our angle:** Air (wind, ventilation, air quality, heat) × **Linked Data & Data Spaces**
**Grand Challenge (from the event page):** design a solution that enables *climate-resilience interventions in the built environment*.
**Awards:** Grand Challenge Winner · Climate Resilience Impact Award · Theme Track Recognition
**Deadline:** submission and mentor sign-off on Thu 10 Dec by 13:00. The pitch is 5 min plus Q&A, at 14:00.

Full transcript: [Keynote1_Ledoux_Transcript.md](Keynote1_Ledoux_Transcript.md)

---

## 1. Keynote I in short (Hugo Ledoux, TU Delft, "Data-Driven Buildings & Cities")

- **Textured meshes are "dumb".** Apple Maps–style meshes look great, but they are only triangles plus texture. A computer can't count buildings with them, and can't answer "what do I see from this window?".
- **Semantic 3D city models** split the city into objects (building, building part, roof, wall, ground, window, door, tree, road…). That makes analysis possible: volumes, window counts, shared walls, and so on.
- **3D Geoinformation group, TU Delft:** about 25 researchers. They cover the whole geo-information chain except data acquisition. Their code is on GitHub under **tudelft3d**. Their website is currently only reachable from inside the TU Delft network.
- **3DBAG** ([3dbag.nl](https://3dbag.nl)) contains every building in the Netherlands (about 11 million). It is reconstructed from BAG footprints and the AHN national LiDAR point cloud, and updated about every 6 months. It is open data and open source (GitHub org *3DBAG*).
  - The models come in several **LODs**: LOD1.2 (block), LOD1.3 (stepped flat roofs) and LOD2.2 (roof shapes, but no dormers or chimneys as separate objects).
  - Downloads are split into small **quadtree tiles** (at most about 3,500 buildings per tile), so you can grab just your area.
  - About 99% of the buildings are geometrically valid. Each building has a validity attribute; an empty list means the building is valid.
  - It is used for insurance (volumes, shared walls), engineering, wind simulation, energy and more.
- **Other reconstruction tools:** Liangliang Nan's regularised reconstruction gives better results but fails in about 10% of cases and takes about a minute per building. The IFC-to-GIS envelope extractor (Jasper van der Vaart) turns a BIM model into its exterior shell at several LODs. There is also tree reconstruction, which works well from terrestrial scans but poorly from aerial LiDAR.
- **CityGML** has been the standard since 2006: "the worst data model, except for all the others". **CityJSON** is the JSON encoding of CityGML and is an OGC standard ([cityjson.org](https://cityjson.org)). It is lean and easy to use in web and ML work, and has lots of tools.
- **val3dity** checks 3D models for geometric errors. Ledoux stressed that **wind, pollution and CFD applications need watertight, valid geometry.**
- **Cloud-optimised 3D formats (in progress):** **CityParquet** and **FlatCityBuf**. All of the Netherlands takes about 14 GB as CityParquet, versus about 65 GB as CityJSON and about 400 GB as CityGML. A single indexed file lets you fetch just "my house" in about 2 seconds.
- **City4CFD** (Clara García-Sánchez): automatically builds watertight city and terrain geometry for CFD, especially OpenFOAM. Doing this by hand used to take about a month. **This is the most directly relevant tool for "air".**
- **Applications he named:** energy (Giorgio Agugiaro's tutorial), shadow, noise, **wind comfort and CFD**, and **dispersion of pollutants or chemicals after a fire or explosion**.
- **ADEs (Application Domain Extensions)** add the details a specific application needs to CityGML or CityJSON (an energy ADE, for example). You can define your own.
- **Q&A:**
  - **3D Tiles** is the best choice for web visualisation; the 3DBAG viewer uses it.
  - BIM↔GIS is "conversion, not integration".
  - Existing buildings are about 90% of the stock and have no BIM, so city-scale data matters.
  - **Mapillary** street-level images could help add facade details (windows, doors).
  - LiDAR is still better than photogrammetry.

---

## 2. What Team 1 can use

| From the keynote | Why it matters for *Air × Linked Data / Data Spaces* |
|---|---|
| **3DBAG** (open, per-building IDs from BAG) | Ready geometry for Eindhoven. The **BAG ID is a stable identifier** that can become a Linked Data URI and the join key for sensor, energy and ownership data. |
| **City4CFD + OpenFOAM** | Wind flow and pollutant dispersion around buildings. That gives the "air" physics. Even a coarse run makes a strong demo. |
| **val3dity / the validity attribute** | Filter out invalid buildings before CFD. It's also a data-quality signal we can publish as metadata in a data space. |
| **CityJSON + Extensions (ADE idea)** | Lightweight way to attach air-quality and ventilation attributes to buildings. It can be mapped to RDF. |
| **CityParquet / FlatCityBuf / cloud-native** | Fits data-space thinking: data stays with its provider, and consumers query only the subset they need. |
| **IFC envelope extractor** | Bridges building scale and city scale if we want one detailed building (ventilation or indoor air) next to the district. |
| **Pollutant and fire dispersion use case** | A concrete climate-resilience story: wildfire smoke, heat-wave smog, industrial incidents. |
| **"Existing stock is 90%, no BIM"** | Supports a city-scale approach (3DBAG plus sensors) rather than BIM-only. |

**The gap he left open is our opportunity.** Ledoux's tools are geometry and file-centric. He said nothing about **linking** these models to live sensor data or **sharing** them under sovereignty or usage rules. That is exactly our theme track.

---

## 3. Suggested project direction (pick one and keep it small)

**"Clean-Air Interventions Data Space for Eindhoven"**: a linked-data knowledge graph plus a data-space demo. It shows which buildings or streets are exposed to poor air or heat, and tests an intervention (trees, green facade, traffic change, ventilation strategy).

1. **Geometry:** 3DBAG tiles for one Eindhoven district (for example Strijp-S around the Evoluon, or the city centre).
2. **Air data:** public air-quality measurements, such as the national network (Luchtmeetnet), citizen sensors (RIVM Samen Meten / Sensor.Community), and KNMI wind data. *Verify on-site which feeds have usable APIs. Ask mentors whether there's a local Eindhoven sensor network dataset.*
3. **Linked Data layer:** convert buildings and sensors to RDF using established vocabularies:
   - **BOT** (building topology) and **GeoSPARQL** (geometry and location)
   - **SOSA/SSN** (sensors and observations)
   - **SAREF4CITY / SAREF4ENVI** (city and environment)

   Every building gets a URI derived from its BAG ID. Then answer SPARQL questions such as *"schools within 200 m of a sensor exceeding the WHO NO₂ guideline"*.
4. **Air physics (optional, if time allows):** a City4CFD/OpenFOAM wind run on a small block. Alternatively, use a simple proxy (street canyon ratio from 3DBAG heights) and link the result back to buildings as observations.
5. **Data space:** show two or three "participants" (municipality, sensor owner, building owner). Each one keeps its own data and shares it through a connector with **usage policies** (ODRL), for example "health-related exposure data only for municipal planning". Even a mocked connector with a clear architecture diagram scores on the theme.
6. **Intervention scenario:** compare before and after for one measure, such as adding trees or a car-free street. Then show who would need to share what data to decide it. That covers the climate-resilience impact.

---

## 4. Next steps

**Tonight (Day 1, working session 18:00–19:30):**
- [ ] Agree on the problem statement in one sentence and the end user (municipality planner? school board? residents?).
- [ ] Split roles:
  - Linked Data / ontology
  - Data wrangling (3DBAG plus air data)
  - Simulation or analysis
  - Pitch and storyline
- [ ] Download 3DBAG tiles for the chosen district (CityJSON) and check which air-quality APIs respond.
- [ ] Ask the rotating mentors: Is there a provided dataset or challenge brief we haven't seen? What are the judging criteria?

**Tomorrow morning (Day 2):**
- [ ] **Keynote III, Jakob Beetz, 09:00**: listen for data-space architecture (IDS, Gaia-X, Eclipse Dataspace Components, DSSC) and how building data is linked. Record it too; I can transcribe it the same way.
- [ ] **Tutorial C, Pieter Pauwels, 11:00**: the whole team should go. Bring concrete questions:
  - BOT vs. CityGML ontology for 3DBAG
  - How to model sensor observations (SOSA)
  - Which triple store or tools to use quickly (GraphDB, Apache Jena Fuseki, Oxigraph, RDFLib)
  - How to express usage policies
- [ ] Ask Hugo Ledoux's group (Giorgio Agugiaro, Taskin Özkan, Hiba Doi) about running City4CFD on a small area in a day.

**Day 2 afternoon:** build the knowledge graph and one or two SPARQL queries end-to-end. Run the simulation or proxy. Draft the data-space architecture diagram.

**Day 3 morning:** freeze features by about 11:00. Build the demo (map + query + before/after), write the 5-min pitch (problem → data → linked data → data space → impact), and get mentor sign-off before 13:00.

### Keep in mind
- **Scope ruthlessly.** One district, one pollutant or wind metric, one intervention. A working end-to-end chain beats a half-built CFD.
- **Pitch for two awards.** Climate Resilience Impact (the intervention story) and Theme Track (proper linked data plus data-space design).
- **Use open, citable data** (3DBAG, AHN, public air data). Open data and reproducibility were themes Ledoux stressed.
