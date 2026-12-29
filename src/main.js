import {sectorDetail} from './sector-detail.js';
import { geography } from './geography.js';
import {prepareJunctions} from './road-junctions.js';
import {roadClearance} from './road-clearance.js';
import {halfLane as streetHalf} from './street-plan.js';
import {clearGisbert} from './frentes-revisados.js';
import {preparePassages} from './pasos-urbanos.js';
import {setupLiveCity} from './live-city.js';
import {prepareCentre} from './centro-vial.js';
import {loadBakedLight} from './baked-light.js';
import { createCustomRoutes } from './custom-routes.js';
import { createDiscoveries } from './discoveries.js';
import { createYesterday } from './yesterday.js';
import { createStories } from './story-routes.js';
import { optimizeRoads } from './road-order.js';
import { createCinematic } from './cinematic.js';
import { createTouristMap } from './tourist-map.js';
import { createChallenges } from './challenges.js';
import { contactLight } from './contact-light.js';
import { createCityLife } from './city-life.js';
import { flightPose } from './documentary.js';
import * as THREE from '../vendor/three.module.js';
import { applyHeights, createWorld, createCar, stepCar, resetCar, carBlocked, pointInRing, SEA_LIMIT, TUNNEL_HEIGHT, tunnelFrame, tunnelFloor } from './world.js';
import { buildTunnels } from './tunnels.js';
import { buildBridges } from './bridges.js';
import { buildGisbert } from './gisbert.js';
import { buildLiftArea, solidLiftArea } from './lift-area.js';
import { VEHICLES, TURBO_DRONE, createVehicleShortcuts, vehicleModel, pickVehicle, spinRotors, airShadow, animateRide, rollWheels, lightVehicle } from './vehicles.js';
import { buildCity } from './city.js';
import { bocanaBuildings, buildBocana, prepareBocana } from './bocana.js';
import { buildEspalmador, espalmadorBuildings, espalmadorGround, prepareEspalmador, solidEspalmador } from './espalmador.js';
import { createDaylight, clockLabel } from './daylight.js';
import { walkups } from './beacons.js';
import { createSea } from './sea.js';
import { buildProps } from './props.js';
import { buildMonuments } from './monuments.js';
import { buildDetails } from './details.js';
import { arsenalBuildings, buildArsenal } from './arsenal.js';
import { landmarkBuildings, solidLandmarks, photoFree, buildLandmarks } from './landmarks.js';
import { buildRooftops } from './rooftops.js';
import { americaBuildings, buildNostromo, buildRipoll, nostromoBuildings, ripollBuildings } from './nostromo.js';
import { planFacades } from './frontage.js';
import { createExplorer } from './explore.js';
import { setupPortal } from './portal.js';
import { trackDistance } from './travel-album.js';
import { createWelcome } from './welcome.js';
import { applyPlacements } from './map-edits.js';
import { createVisits } from './visits.js';
import { createVisual, facadeDistricts } from './visual.js';
import { applyBuildingEdits, applyRoadEdits, buildEditorObjects } from './editor-runtime.js';
import { normalizeMapEdits } from './map-edits.js';
import { prepareAxisElevations } from './axis-streets.js';
import { shopfronts } from './shopfronts.js';
import { buildCaballero, planCaballero } from './caballero.js';
import { ALAMEDA_FRONTS, prepareAlamedaMap } from './alameda-plan.js';
import { ALAMEDA_APPEARANCES } from './alameda-appearances.js';
import { alamedaBuildings, buildAlamedaBuildings } from './alameda-buildings.js';
import { PASEO13_APPEARANCES } from './paseo13-appearances.js';
import { PASEO13_FRONTS, PASEO13_REPLACED_BUILDINGS } from './paseo13-plan.js';
import { buildPaseoBuildings, paseoBuildingIndices } from './paseo13-buildings.js';
import { ENSANCHE_APPEARANCES } from './ensanche-appearances.js';
import { buildEnsancheBuildings, ensancheBuildings } from './ensanche-buildings.js';
import { REINA_FRONTS, SALIDA_FRONTS } from './ensanche-plan.js';
import { GATE } from './arsenal-plan.js';
import { createModelStreaming } from './models.js';
import { loadDistricts } from "./district-loader.js";
import { loadJson } from './resources.js';
import { clipStaticMeshes } from './visible-ranges.js';
import { citySectors } from './sectors.js';
import { createPerformancePanel } from './performance-panel.js';
import { extendMap } from './map-extension.js';
import { buildDetailedCoast, coastGround, coastTrees, prepareCoast } from './costa.js';
import { buildDistricts, districtBuildings, SALA_PERAL } from './distritos.js';
import { prepareRondas } from './rondas.js';
import { planCalleFronts } from './alzados-calles.js';
import { buildSkateCarlos3, inSkateCarlos3, prepareSkateCarlos3 } from './skate-carlos3.js';
import { buildZermeno, inZermeno, zermenoPalms } from './zermeno.js';
import { alfonsoSidewalkTrees, buildAlfonsoMedian, onAlfonsoMedian, separateAlfonso } from './alfonso-mediana.js';
import { buildPlazaAlicante, onPlazaAlicante, plazaAlicantePalms } from './plaza-alicante.js';
import { balconesBuildings, buildBalconesAzules } from './balcones-azules.js';
import { buildGasolineras, gasolinerasBuildings, prepareGasolineras } from './gasolineras.js';
import { buildJuan23, juan23ManagesTrees, juan23Trees, prepareJuan23 } from './juan23.js';
import { buildSeamarks } from './seamarks.js';
import { buildHarbour } from './harbour.js';
import { buildPortPlaza, portPlazaGround, preparePortPlaza } from './port-plaza.js';
import { buildWaterfront, prepareWaterfront, waterfrontGround, waterfrontTrees } from './waterfront.js';
import { planStreets } from './street-plan.js';
import { buildStreetPaving } from './street-paving.js';
import { prepareStreetDetail } from './texturas-calles.js';
import { separateCalleReal } from './calle-real-mediana.js';
import { buildReyCourt, reyKioskBuildings, reyManagesTrees, reyTrees } from './plaza-rey.js';
import { buildPlazaSpaces, managesPlazaTrees, mandarachePalms } from './plazas.js';
import { buildPlazaBuildings, plazaBuildingIndices } from './plaza-buildings.js';
import { PLAZA_APPEARANCES, PLAZA_FRONTS, preparePlazaDestinations, RISUENO } from './plazas-plan.js';
import { LAGO_APPEARANCES, LAGO_FRONTS, prepareLagoDestinations } from './lago-plan.js';
import { buildLago, lagoTrees, managesLagoTrees, replacesLagoPath } from './lago.js';
import { buildEscombreras } from './escombreras.js';
import { buildCastillos, castleBuildings, castlesGround } from './castillos.js';
import { prepareEscombrerasTunnels } from './tunel-escombreras.js';
import { buildMalls, mallBuildings } from './centros-comerciales.js';
import { algamecaBuildings, buildAlgameca } from './algameca.js';
import { buildCuatroCaminos } from './cuatro-caminos.js';
import { buildMotorwaySigns } from './senales-autovia.js';
import { buildMonteSacro, monteSacroBuildings, monteSacroGround, prepareMonteSacro } from './monte-sacro.js';
import { buildTerrainFixes, fixesGround, navalManagesTrees, navalPalms, prepareTerrainFixes } from './ajustes-terreno.js';
import { buildNewPlazas, plazasNuevasManageTrees, plazasNuevasTrees } from './plazas-nuevas.js';
import { buildRectorado, rectoradoBuildingIndices, rectoradoManagesTrees, rectoradoPalms, replacesRectoradoPath } from './rectorado.js';
import { buildRailStation, railwayBuildings } from './rail-station.js';
import { buildRailways, carveRailways } from './vias.js';
import { prepareTorreciegaOverpass } from './torreciega.js';
import { buildNavantia } from './navantia.js';
import { buildContainerTerminal, prepareTerminal } from './contenedores.js';
import { prepareBahia } from './bahia.js';
import { buildMobiliario } from './mobiliario.js';
import { buildHitos, hitosBuildings } from './hitos.js';
import { buildBatel } from './batel.js';
import { buildEscalinata, inEscalinata } from './escalinata.js';
import { bahiaBuildings, buildBahiaEdificios } from './bahia-edificios.js';
import { buildDiqueSeco, prepareDiqueSeco } from './dique-seco.js';
import { buildMurallaMar, prepareMurallaMar } from './muralla-mar.js';
import { buildEquipamientos, equipamientosBuildings } from './equipamientos.js';
import { buildHoteles, hotelesBuildings } from './hoteles.js';
import { buildEducacionPolicia, educacionBuildings } from './educacion-policia.js';
import { buildTeatroExcavaciones } from './teatro-excavaciones.js';
import { buildRambla } from './rambla.js';
import { buildFuenteAlameda, inFuenteAlameda } from './fuente-alameda.js';
import { buildAuditorioTorres, inAuditorioTorres } from './auditorio-torres.js';
import { buildMuelleAlfonso, galeriaBuildings, inMuelleAlfonso } from './muelle-alfonso.js';
import { buildNavesNavantia, navesBuildings } from './naves-navantia.js';
import { buildTrains } from './trenes.js';
import { buildBaterias, bateriasBuildings } from './baterias.js';
import { buildBaterias381, baterias381Buildings } from './baterias-381.js';
import { buildBateriasCosta, bateriasCostaBuildings } from './baterias-costa.js';
import { buildIslotes } from './islotes.js';
import { prepareCampos, buildCampos } from './campos.js';
import { prepareRutas } from './rutas.js';
import { buildEstacionFeve, feveBuildings } from './estacion-feve.js';
import { prepareStationMap, SAN_JOSE_TREES, stationIslandsManageTrees } from './station-plan.js';
import { buildStreetObjects, streetVegetation } from './street-objects.js';
import { siteBuildings, solidSites, buildSites } from './sites.js';
import { buildStatues } from './statues.js';
import { buildMemorials } from './memorials.js';
import { placeBuildings, solidPlaces, buildPlaces } from './places.js';
import { fortBuildings, solidForts, buildForts } from './forts.js';
import { civicBuildings, solidCivic, buildCivic } from './civic.js';
import { ancientBuildings, solidAncient, buildAncient } from './ancient.js';
import { outerBuildings, solidOuter, buildOuter } from './outer.js';
import { historicBuildings, solidHistoric, buildHistoric, artilleriaPalms } from './historic.js';
import { buildCascoBuildings, planCascoBuildings, prepareCascoBuildings } from './casco-streets.js';
import { sanFranciscoBuildings } from './san-francisco-facades.js';
import { buildSanFrancisco } from './san-francisco.js';
import { createTours } from './tours.js';
import { createAutoTour } from './auto-tour.js';
import { createGuide } from './guide.js';
import { createNavigation } from './navigation.js';
import { createPlan } from './plan.js';
import { sportsBuildings, solidSports, buildSports } from './sports.js';
import { createAmbient } from './ambient.js';
import { createHarbourLife } from './harbour-life.js';
import { createStreetLife } from './streetlife.js';
import { heritageLights } from './heritage-light.js';
import { catchShade, createSurroundings, dressStatic, finish, prepareRenderer } from './acabado.js';
import { createTraffic, overlap } from './traffic.js';
import { createPedestrians } from './pedestrians.js';
import { buildMarkings } from './markings.js';
import { setRain } from './paraguas.js';
import { createTrials } from './pruebas.js';
import { canHop, createJets, startHop, stepHop } from './salto.js';
import { createPad, mergeInput, flightInput } from './gamepad.js';
import { creaMando, suaviza } from './mando.js';
import { creaMovil } from './movil.js';
import { takeOff, land, stepDrone, droneCamera, inside, createRoofScan } from './drone.js';
import { prepareNavigation, launchBoat, stepBoat, createBoatRide } from './boat.js';
import { createBoatWake } from './estela.js';
import { createRideCamera, createRideMotion } from './ride-motion.js';
import { createMarine } from './marine.js';
import { createSound } from './sound.js';
import { createSkid } from './derrape.js';
import { createRadio } from './radio.js';

const padEl = document.getElementById('pad');
const status = document.getElementById('status');
const speedEl = document.getElementById('speed');
const altEl = document.getElementById('alt');
const streetEl = document.getElementById('street');
const placeEl = document.getElementById('place');
const clockEl = document.getElementById('day-clock');

function createRenderer() {
  try {
    const renderer=new THREE.WebGLRenderer({antialias:true});
    if(!(renderer.getContext() instanceof WebGL2RenderingContext)){
      renderer.dispose();
      throw Error('Se necesita WebGL 2');
    }
    return renderer;
  } catch (cause) {
    throw new Error('No se pudo iniciar WebGL 2. Prueba otro navegador o activa la aceleración gráfica.', { cause });
  }
}

function fillCredits(facades) {
  const list = document.getElementById('credits-list');
  const link = (text, href) => {
    const a = document.createElement('a');
    a.textContent = text;
    // Solo enlaces web: los datos vienen de fuentes externas.
    if (/^https?:\/\//.test(href ?? '')) a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  };
  for (const { subject, credit } of facades) {
    const item = document.createElement('li');
    item.append(`${subject}: `, link(credit.title.replace(/^File:/, ''), credit.pageUrl), `, de ${credit.author}, `, link(credit.licence, credit.licenceUrl));
    list.append(item);
  }
  const dialog = document.getElementById('credits-dialog');
  document.getElementById('credits-open').addEventListener('click', (event) => {
    event.currentTarget.blur();
    dialog.showModal();
  });
}

function creditModel(model) {
  const list = document.getElementById('credits-list');
  const item = document.createElement('li');
  const link = Object.assign(document.createElement('a'), { textContent: model.title, target: '_blank', rel: 'noopener' });
  if (/^https:\/\//.test(model.url ?? '')) link.href = model.url;
  item.append('Modelo 3D: ', link, `, de ${model.author}, ${model.licence} (malla simplificada y reescalada)`);
  list.append(item);
}

async function start() {
  const renderer = createRenderer();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  prepareRenderer(renderer);
  document.body.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const daylight = createDaylight(scene);
  scene.userData.daylight = daylight.state;
  // La niebla tapa todo a 1500 m: no hace falta dibujar más lejos.
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.5, 1600);

  const bar = document.getElementById('load-bar');
  const percent = document.getElementById('load-percent');
  const stage = document.getElementById('load-stage');
  const progress = (value, label) => {
    if (value !== bar.value) {
      bar.value = value;
      percent.textContent = `${value} %`;
    }
    if (label) stage.textContent = label;
  };
  const paintStage = async (value, label) => {
    performance.mark(`carga ${value}`);
    progress(value, label);
    // Deja un fotograma al navegador antes de cada bloque de construcción del mapa.
    await new Promise((resolve) => {
      if (document.hidden) setTimeout(resolve, 0);
      else requestAnimationFrame(() => setTimeout(resolve, 0));
    });
  };
  const files = [
    ['data/extras.json', true], ['data/heights.json', true], ['data/facades.json', true], ['data/detail.json', true],
    ['data/rooftops.json', true], ['data/sports.json', true], ['data/geo68/index.json', true], ['data/marks.json', true],
    ['assets/models/manifest.json', true], ['data/map-edits.json', true], ['data/street-objects.json', true],
    ['data/avance-costa.json'], ['data/alzados-rondas.json'], ['data/escombreras.json', true], ['data/algameca.json', true], ['data/vias.json', true], ['data/costa-ampliada.json', true],
    ['data/barrios.json', true], ['data/rutas.json', true], ['data/parques-campos.json', true], ['data/mobiliario.json', true], ['data/palos.json', true], ['data/centro-vial.json', true], ['data/barrios-vial.json', true],
  ];
  let downloaded = 0, mapFraction = 0;
  const downloadProgress = () => progress(Math.floor(5 + 59 * (mapFraction * 20 + downloaded) / (20 + files.length)));
  progress(5, 'Descargando el mapa…');
  // Los recursos opcionales se cargan en paralelo. La ciudad funciona sin el atlas.
  const lightReady=loadBakedLight(renderer);
  const mapRequest = loadJson('data/cartagena.json', {
    useWorker: true,
    estimatedBytes: 6_000_000,
    onProgress: (fraction) => { mapFraction = fraction; downloadProgress(); },
  }).catch((cause) => {
    throw new Error('No se pudo cargar el mapa de Cartagena. Recarga la página para volver a intentarlo.', { cause });
  });
  const [map, extras, measured, listed, detail, rooftops, sports, roofs, marks, manifest, fileEdits, urbanObjects, extension, rondasPlan, escombreras, algameca, vias, costaAmpliada, barrios, rutas, parquesCampos, mobiliario, palos, centreSurvey, districtSurvey] = await Promise.all([
    mapRequest, ...files.map(([url, optional]) => (url==="data/barrios.json" ? loadDistricts() : loadJson(url, { optional, useWorker: /costa-ampliada|rutas|palos/.test(url) })).finally(() => { downloaded++; downloadProgress(); })),
  ]);
  await paintStage(67, 'Preparando el terreno…');
  // Pasos de peatones de OSM cartografiados como nodos, en todo el mapa (scripts/mobiliario.mjs).
  if (marks && mobiliario?.crossings) marks.nodes = [...(marks.nodes ?? []), ...mobiliario.crossings];
  let edits = fileEdits;
  try {
    const path = new URL('./tools/map-editor.html', location.href).pathname;
    const draft = localStorage.getItem('cartagena-ediciones:' + path);
    if (draft) edits = normalizeMapEdits(JSON.parse(draft));
  } catch (error) { console.warn('Se usará el mapa del proyecto.', error); }
  extendMap(map, extension);
  extendMap(map, escombreras);
  extendMap(map, algameca);
  await paintStage(68, 'Preparando el litoral…');
  extendMap(map, costaAmpliada);
  await paintStage(69, 'Integrando los barrios…');
  extendMap(map, barrios);
  extendMap(map, rutas);
  extendMap(map, palos);
  prepareCentre(map,marks,centreSurvey,districtSurvey);
  prepareNavigation(map, costaAmpliada, palos);
  // Dos fichas de Catastro representan el mismo volumen. Conservar los índices del editor.
  const duplicate = barrios?.buildings.find(b=>b.id==='c47283');
  const original = barrios?.buildings.find(b=>b.id==='c47281');
  if (duplicate && original && duplicate.h===original.h && JSON.stringify(duplicate.p)===JSON.stringify(original.p)) duplicate.gone=true;
  prepareEscombrerasTunnels(map);
  preparePlazaDestinations(map);
  prepareLagoDestinations(map);
  applyHeights(map.buildings, measured?.heights);
  prepareAlamedaMap(map);
  prepareStationMap(map);
  preparePortPlaza(map);
  prepareTerrainFixes(map, extras);
  prepareMonteSacro(map);
  prepareWaterfront(map);
  prepareCoast(map);
  prepareEspalmador(map);
  prepareBocana(map);
  prepareTerminal(map);
  prepareBahia(map);
  prepareDiqueSeco(map);
  prepareMurallaMar(map);
  carveRailways(map, vias);
  if (parquesCampos) map.areas.push(...parquesCampos.areas);
  prepareCampos(map, parquesCampos);
  prepareSkateCarlos3(map);
  prepareJuan23(map);
  prepareGasolineras(map);
  prepareRutas(map, rutas);
  prepareJunctions(map.roads);
  applyRoadEdits(map, edits);
  prepareTorreciegaOverpass(map);
  preparePassages(map);
  clearGisbert(map);
  separateCalleReal(map, marks);
  separateAlfonso(map, marks);
  applyBuildingEdits(map, edits);
  applyPlacements(extras?.trees,urbanObjects ?? [],edits);
  // Carril este, antes de Héroes de Cavite. Fuera de las balizas de Cavite y El Zulo.
  map.start={x:-100,z:245.64,heading:1.664};
  const world = createWorld({ ...map, extras }, {
    levelRoads: true, inferBridges:true,
    groundOverlay: (x, z, y) => espalmadorGround(x, z, monteSacroGround(x, z, castlesGround(x, z, fixesGround(x, z, coastGround(x, z, waterfrontGround(x, z, portPlazaGround(x, z, y))))), map.monteSacroTerrace)),
  });
  world.clearance=roadClearance(world,world.roadSegments,streetHalf);
  const sea = createSea(world, daylight.state);
  const wake = createBoatWake(sea.heightAt, sea.mesh.material.uniforms);
  const boatRide = createBoatRide(sea.heightAt);
  scene.add(sea.mesh, wake.mesh);
  clockEl.addEventListener('click', () => {
    daylight.next();
    sea.update(0);
    updateNight(0);
    drawClock();
  });
  drawClock();
  world.monumentHeadings = edits?.headings;
  // Tejados reales (color y forma) sacados de la ortofoto del IGN; sin el fichero, city.js usa azoteas de colores al azar.
  const geo=geography(Array.isArray(roofs)?roofs:[]);
  world.roofs=geo;
  geo.update(map.start,320);
  solidLandmarks(world);
  solidSites(world);
  solidPlaces(world);
  solidLiftArea(world);
  solidForts(world);
  solidCivic(world);
  solidAncient(world);
  solidOuter(world);
  solidHistoric(world);
  solidSports(world, sports);
  solidEspalmador(world);
  const cascoBuildings = planCascoBuildings(world);
  prepareCascoBuildings(cascoBuildings);
  // El fichero anota también los edificios descartados, sin recorte.
  const facades = (listed ?? []).filter((f) => f.quad);
  const facadePlan = planFacades(world, facades, measured?.heights);
  const sanFrancisco = sanFranciscoBuildings(world);
  for (const i of sanFrancisco) world.data.buildings[i].solid = true;
  const cascoShells = new Set();
  world.modelledEdges = new Set();
  for (const [i, { style }] of cascoBuildings) {
    if (!style.overlay) cascoShells.add(i);
    else for (const [edge] of [...(style.sections ?? []), ...(style.fronts ?? [])]) world.modelledEdges.add(`${i}:${edge}`);
  }
  const ripoll = [...ripollBuildings(world), ...americaBuildings(world)];
  const nostromo = [...nostromoBuildings(world), ...ripoll];
  const railFacilities = railwayBuildings(world);
  const reyKiosks = reyKioskBuildings(world);
  const alamedaLandmarks = alamedaBuildings(world);
  const paseoLandmarks = paseoBuildingIndices(world);
  const ensancheLandmarks = ensancheBuildings(world);
  const districtLandmarks = districtBuildings(world);
  const plazaLandmarks = plazaBuildingIndices(world);
  const rectoradoLandmarks = rectoradoBuildingIndices(world);
  const customBuildings = [
    ...landmarkBuildings(world), ...placeBuildings(world), ...fortBuildings(world), ...civicBuildings(world),
    ...ancientBuildings(world), ...outerBuildings(world), ...castleBuildings(world), ...monteSacroBuildings(world), ...mallBuildings(world), ...gasolinerasBuildings(world), ...balconesBuildings(world), ...algamecaBuildings(world), ...hitosBuildings(world), ...bateriasBuildings(world), ...baterias381Buildings(world), ...bateriasCostaBuildings(world), ...feveBuildings(world), ...espalmadorBuildings(world), ...bocanaBuildings(world), ...bahiaBuildings(world), ...equipamientosBuildings(world), ...hotelesBuildings(world), ...educacionBuildings(world), ...galeriaBuildings(world), ...navesBuildings(world), ...historicBuildings(world), ...sportsBuildings(world, sports),
    ...nostromo, ...railFacilities, ...reyKiosks, ...sanFrancisco, ...alamedaLandmarks, ...paseoLandmarks,
    ...ensancheLandmarks, ...districtLandmarks, ...plazaLandmarks, ...rectoradoLandmarks,
  ];
  const sites = siteBuildings(world);
  // photoFree también descarta recortes que apuntan a otro inmueble, como la iglesia del Carmen.
  const unused = new Set([...photoFree(world), ...customBuildings, ...cascoShells]);
  const reusedGate = detail ? GATE : null;
  const ownShells = new Set([...customBuildings, ...sites, ...cascoShells]);
  const axis = prepareAxisElevations(world, ownShells);
  const alameda = prepareAxisElevations(world, ownShells, {
    fronts: ALAMEDA_FRONTS, appearances: ALAMEDA_APPEARANCES, replacedBuildings: [553, 917],
  });
  const paseo = prepareAxisElevations(world, ownShells, {
    fronts: PASEO13_FRONTS, appearances: PASEO13_APPEARANCES,
    replacedBuildings: PASEO13_REPLACED_BUILDINGS, skipBuildings: ownShells,
  });
  const options = { appearances: ENSANCHE_APPEARANCES, replacedBuildings: [], skipBuildings: ownShells };
  const reina = prepareAxisElevations(world, ownShells, { ...options, fronts: REINA_FRONTS });
  const salida = prepareAxisElevations(world, ownShells, { ...options, fronts: SALIDA_FRONTS });
  const plazas = prepareAxisElevations(world, ownShells, {
    fronts: PLAZA_FRONTS, appearances: PLAZA_APPEARANCES, replacedBuildings: [348], skipBuildings: ownShells,
  });
  const lago = prepareAxisElevations(world, ownShells, {
    fronts: LAGO_FRONTS, appearances: LAGO_APPEARANCES, replacedBuildings: [], skipBuildings: ownShells,
  });
  const axes = [axis, alameda, paseo, reina, salida, plazas, lago, shopfronts(world, ownShells), planCaballero(world, ownShells)];
  const rondas = prepareRondas(world, rondasPlan, ownShells, axes);
  axes.push(rondas);
  // Los edificios con alzado fotográfico (facades.json) se quedan con él: dos fachadas en la misma arista parpadean.
  const photoBuildings = facades.filter((f) => !unused.has(f.building)).map((f) => f.building);
  world.calleFronts = planCalleFronts(world, new Set([...ownShells, ...photoBuildings]), axes);
  axes.push(world.calleFronts);
  const replacedFacades = new Set(axes.flatMap(({ replaced }) => [...replaced]));
  for (const key of world.photoEdges) {
    const i = Number(key.split(':')[0]);
    if (i === reusedGate || unused.has(i) || replacedFacades.has(i)) world.photoEdges.delete(key);
  }
  world.axisShells = new Map(axes.flatMap(({ shells }) => [...shells]));
  for (const { edgeKeys } of axes) for (const key of edgeKeys) world.modelledEdges.add(key);
  const elevations = facadePlan.filter(({ facade }) => facade.building !== reusedGate &&
    !unused.has(facade.building) && !replacedFacades.has(facade.building));
  const detailed = new Set([...ownShells, ...replacedFacades, ...world.axisShells.keys(), ...elevations.map(e => e.facade.building)]);
  try {
    localStorage.setItem('cartagena-modelados', JSON.stringify([...detailed].map(i => map.buildings[i]?.id).filter(Boolean)));
  } catch { /* El editor puede funcionar sin este índice. */ }
  fillCredits(facades.filter((f) => !unused.has(f.building) && !replacedFacades.has(f.building)));
  const monuments = buildMonuments(world);
  // world.industrial son los edificios que city.js no levanta. El Arsenal dibuja los suyos
  // antes de que se sumen las iglesias y el Consistorial.
  world.industrial = detail ? arsenalBuildings(world) : new Set();
  // Lo que ya modela otro módulo (p. ej. las naves de naves-navantia.js) no lleva además la nave genérica del
  // Arsenal: dos copias en el mismo sitio parpadean.
  for (const i of customBuildings) world.industrial.delete(i);
  // La Puerta la dibuja arsenal.js entera: city.js no le pone el bloque genérico con balcones.
  if (detail) world.industrial.add(GATE);
  if (detail) scene.add(buildArsenal(world, detail));
  world.industrial = new Set([...world.industrial, ...customBuildings, ...sites]);
  // El torreón del Gran Hotel sigue apoyado en la altura de su fachada modelada.
  const rooftopModels = buildRooftops(world, rooftops ?? []);
  for (const i of cascoShells) world.industrial.add(i);
  scene.add(buildSanFrancisco(world, sanFrancisco), buildCascoBuildings(world, cascoBuildings), buildCaballero(world));
  const seamarks = buildSeamarks(world);
  const portPlaza = buildPortPlaza(world);
  const waterfront = buildWaterfront(world);
  const reyCourt = buildReyCourt(world);
  const plazaSpaces = buildPlazaSpaces(world);
  const elLago = buildLago(world);
  prepareStreetDetail(world.data);
  const streets = planStreets(world.data,marks?.controls);
  const portRoad = waterfront.userData.replacesRoad;
  const replacesRoad = (road, x, z) => portRoad(road, x, z) || streets.replacesRoad(road, x, z) ||
    replacesLagoPath(road, x, z) || replacesRectoradoPath(road, x, z) ||
    (road.n === 'Plaza de Risueño' && pointInRing(x,z,RISUENO));
  await paintStage(76, 'Construyendo la ciudad…');
  const malls=buildMalls(world);
  const city = buildCity(world, replacesRoad, streets.halfLane, map.start);
  geo.bind(city.userData.blocks.invalidate);
  const editedFurniture = buildEditorObjects(world, edits);
  const districts = facadeDistricts(world, [elevations, ...axes.map(axis => axis.facades)]);
  await paintStage(80, 'Preparando calles y fachadas…');
  scene.add(
    city, districts.group, editedFurniture,
    buildPlazaBuildings(world, plazaLandmarks), plazaSpaces,
    elLago, buildRectorado(world, rectoradoLandmarks), buildNewPlazas(world), buildTerrainFixes(world), buildEscombreras(world), buildCastillos(world), buildMonteSacro(world), malls, buildGasolineras(world), buildPlazaAlicante(world), buildBalconesAzules(world), buildCuatroCaminos(world), buildMotorwaySigns(world), buildAlgameca(world),
    buildEnsancheBuildings(world, ensancheLandmarks),
    buildDistricts(world, districtLandmarks),
    buildAlamedaBuildings(world, alamedaLandmarks),
    buildPaseoBuildings(world, paseoLandmarks),
    buildLandmarks(world), rooftopModels, monuments, seamarks, buildTunnels(world), buildBridges(world), buildGisbert(world), buildLiftArea(world), buildSites(world), buildPlaces(world), buildForts(world), buildCivic(world), buildAncient(world), buildOuter(world), buildHistoric(world), buildDetails(world, detail), buildStatues(world, detail), buildMemorials(world, detail),
  );
  await paintStage(84, 'Colocando arbolado y mobiliario…');
  const portTrees = waterfrontTrees(world);
  const managesSquares = (x,z) => managesPlazaTrees(x,z) || managesLagoTrees(x,z) || rectoradoManagesTrees(x,z) || plazasNuevasManageTrees(x,z);
  const furniture = buildProps(world, {
    useOrtho: true,
    trees: [...portTrees.trees, ...lagoTrees(), ...rectoradoPalms(), ...plazasNuevasTrees(world),
      ...streetVegetation(world, streets).filter(({ x, z }) => !inZermeno(x, z) && !onAlfonsoMedian(x, z) && !onPlazaAlicante(x, z) && !juan23ManagesTrees(x, z) && !portTrees.manages(x, z) && !stationIslandsManageTrees(x, z) && !reyManagesTrees(x, z) && !managesSquares(x,z)),
      ...SAN_JOSE_TREES.map(([x, z]) => ({ x, z, kind: 'fan', palm: true, scale: 0.56 })), ...reyTrees(), ...coastTrees(), ...mandarachePalms(), ...zermenoPalms(), ...juan23Trees(), ...alfonsoSidewalkTrees(world), ...plazaAlicantePalms()].filter(({ x, z }) => !inSkateCarlos3(x, z, 1) && !navalManagesTrees(x, z) && !inEscalinata(x, z) && !inFuenteAlameda(x, z, 1.5) && !inAuditorioTorres(x, z, 2) && !inMuelleAlfonso(x, z, 1)).concat(navalPalms(), artilleriaPalms(world)),
    manages: (x, z) => inSkateCarlos3(x, z, 1) || inZermeno(x, z) || onAlfonsoMedian(x, z) || onPlazaAlicante(x, z) || juan23ManagesTrees(x, z) || navalManagesTrees(x, z) || inEscalinata(x, z) || inFuenteAlameda(x, z, 1.5) || inAuditorioTorres(x, z, 2) || inMuelleAlfonso(x, z, 1) || portTrees.manages(x, z) || streets.managesTrees(x, z) || stationIslandsManageTrees(x, z) || reyManagesTrees(x, z) || managesSquares(x,z),
    halfLane: streets.halfLane,
    lamps: mobiliario?.lamps ?? [],
  });
  scene.add(furniture, buildSports(world, sports));
  const portModels = buildHarbour(world);
  const markings = buildMarkings(world, marks, {platforms:streets.platforms});
  scene.add(markings, portModels, buildNostromo(world), buildRipoll(world, ripoll), portPlaza, waterfront, buildDetailedCoast(world));
  const streetObjects = buildStreetObjects(world, streets, [...(urbanObjects ?? []), ...(mobiliario?.objects ?? [])],true);
  const roadside = buildMobiliario(world, mobiliario);
  scene.add(roadside);
  const detailStream=sectorDetail(scene,world,geo,malls,roadside);
  function updateDistricts(){
    geo.update(camera.position,camera.far);
    detailStream.parking(camera.position,camera.far);
    detailStream.update();
    streetObjects.userData.update(camera.position,camera.far,mesh=>{
      dressStatic(mesh);clipStaticMeshes(mesh);
    });
  }
  const trains = buildTrains(world, vias);
  const terminal = buildContainerTerminal(world);
  const bahiaEdificios = buildBahiaEdificios(world);
  scene.add(buildStreetPaving(world, streets), streetObjects, buildRailStation(world), buildRailways(world, vias), trains, buildNavantia(world), terminal, buildHitos(world), buildBatel(world), buildEscalinata(world), buildMurallaMar(world, (x, z) => inEscalinata(x, z)), bahiaEdificios, buildEquipamientos(world), buildHoteles(world), buildEducacionPolicia(world), buildTeatroExcavaciones(world), buildRambla(world), buildFuenteAlameda(world), buildAuditorioTorres(world), buildMuelleAlfonso(world), buildNavesNavantia(world), buildDiqueSeco(world), buildBaterias(world), buildBaterias381(world), buildBateriasCosta(world), buildIslotes(world, costaAmpliada?.islands), buildEstacionFeve(world), buildEspalmador(world), buildBocana(world), buildCampos(world, parquesCampos), buildSkateCarlos3(world), buildZermeno(world), buildAlfonsoMedian(world), buildJuan23(world), reyCourt);
  // El LOD de la pintura cambia la visibilidad, no la transformación.
  for (const root of [markings, streetObjects, roadside]) root.traverse(object => {
    object.updateMatrix();
    object.matrixAutoUpdate = false;
  });
  const smallObjects = [];
  scene.traverse((mesh) => {
    if (mesh.isMesh && !mesh.isInstancedMesh && mesh.parent !== city) smallObjects.push(mesh);
  });
  dressStatic(scene);
  // El mapa de sombras se rehace seis veces por segundo: la de un tren iría a saltos.
  trains.traverse((mesh) => { mesh.castShadow = false; });
  const staticMeshes=clipStaticMeshes(scene);
  // Las fachadas se construyen también después del arranque.
  districts.group.addEventListener('childadded', ({child}) => { dressStatic(child); clipStaticMeshes(child); });
  // El mundo mantiene el origen. Los vehículos y demás hijos animados
  // siguen recalculando sus transformaciones independientemente.
  for(const root of [scene,city,furniture]){
    root.updateMatrix();
    root.matrixAutoUpdate=false;
  }
  for(const child of [...city.children,...furniture.children]){
    if(!child.isMesh)continue;
    child.updateMatrix();
    child.matrixAutoUpdate=false;
  }
  const visibility=citySectors(scene,city);
  const performancePanel=createPerformancePanel(renderer,visibility.stats);
  const gpuOption=document.getElementById('gpu-option'),gpuState=document.getElementById('gpu-state');
  gpuOption.disabled=!navigator.gpu || typeof Worker==='undefined';
  try{gpuOption.checked=!gpuOption.disabled && localStorage.getItem('cv-gpu')==='1';}catch{}
  const gpuLabel=mode=>{gpuState.textContent='WebGPU · '+mode;};
  gpuOption.onchange=()=>{
    try{localStorage.setItem('cv-gpu',gpuOption.checked?'1':'0');}catch{}
    gpuLabel(gpuOption.checked?'…':'CPU');
    visibility.start(staticMeshes,gpuOption.checked,gpuLabel);
  };
  gpuLabel(gpuOption.checked?'…':'CPU');
  visibility.start(staticMeshes,gpuOption.checked,gpuLabel);
  const modelStreaming = createModelStreaming(world, monuments, manifest, { onLoaded: creditModel });
  const marine = createMarine(world, sea);
  scene.add(marine.group);

  await paintStage(88, 'Preparando los vehículos…');
  const car = createCar(world.data.start);
  if (carBlocked(world, car.x, car.z, car.heading, car.spec.half)) resetCar(world, car);
  const peralButton = document.getElementById('peral-visit');
  let museumView = false;
  const peralNearby = () => !car.air && !car.spec.water && Math.hypot(car.x - SALA_PERAL.entrance[0], car.z - SALA_PERAL.entrance[1]) < 42;
  function visitPeral(visit) {
    if (visit && !peralNearby()) return;
    museumView = visit;
    car.speed = 0;
    if (visit) { sound.update(vehicle, 0, 0, car.spec.top); sound.setSkid(0); }
    peralButton.textContent = visit ? 'Volver a la calle' : 'Ver el submarino Peral';
  }
  peralButton.addEventListener('click', () => visitPeral(!museumView));
  addEventListener('keydown', (event) => {
    if (museumView && event.key === 'Escape') visitPeral(false);
  });
  const traffic = createTraffic(world, { marks, reserve:6, roadPlan:markings.userData.plan });
  const people = createPedestrians(world,{reserve:16});
  const streetVehicles = [...traffic.cars, ...traffic.buses];
  const streetlife = createStreetLife(world, { marks, roadPlan:markings.userData.plan, vehicles:streetVehicles, signals: traffic.signals, streetObjects: streetObjects.userData.benches });
  const walkers = [...people.walkers, ...streetlife.walkers];
  // Las reglas y los pasos ya tienen sus propios datos. Soltar los triángulos JS
  // y los índices de trabajo del pintado, duplicados por los buffers de WebGL.
  // El modo realista consulta todavía los límites de velocidad al iniciarse.
  markings.userData.plan={paths:markings.userData.plan.paths.map(({road,speed})=>({road,speed}))};
  const harbour = createHarbourLife(world,sea,portModels.userData.plan);
  sea.setCoast(city,portModels,harbour.group,scene.getObjectByName('Cielo, sol y luna'));
  const heritage = heritageLights(scene, world, matchMedia('(pointer:coarse)').matches ? 2 : 3);
  scene.add(streetlife.group, harbour.group);
  const cityLife = createCityLife(scene,world);
  const contacts = contactLight(scene,world,streetVehicles,streetObjects.userData.benches,furniture.userData.lamps,furniture.userData.trees,walkers);
  const visual = createVisual({ sea, world, portPlan:portModels.userData.plan, renderer, scene, camera, daylight, city, furniture, traffic, people, districts, smallObjects, thunder: (distance) => sound.thunder(distance),
    surroundings: createSurroundings(world, furniture.userData.lamps, (b) => world.heightAt(...b.p[0]) + (b.h || 6)) });
  scene.add(catchShade(traffic.group), catchShade(people.group));
  // Después de todo lo sólido: las paradas se comprueban contra los obstáculos.
  const tours = createTours(world, {doc:null});
  const nav = createNavigation(world, { detail, guideStops:[...tours.sights,...walkups] });
  const auto = createAutoTour(world,nav,tours.sights);
  scene.add(nav.group);
  let vehicle;
  let model;
  const headlights = new THREE.SpotLight('#fff0cb', 0, 49, 0.48, 0.66, 1.65);
  headlights.name = 'Faros del jugador';
  scene.add(headlights, headlights.target);
  let beaconTime = 0;
  const rideMotion = createRideMotion(world, streets, ground);
  let brakeLights = false, direction = 0, signalTime = 0, signalTurn = 0;
  const signalButtons = document.querySelectorAll('[data-indicator]');
  function setIndicator(value) {
    direction = value === direction ? 0 : value;
    signalTime = beaconTime;
    signalTurn = 0;
    for (const button of signalButtons) button.setAttribute('aria-pressed', Number(button.dataset.indicator) === direction);
  }
  for (const button of signalButtons) button.addEventListener('click', () => {
    if (!explorer.walking && !car.air && !car.spec.water) setIndicator(Number(button.dataset.indicator));
  });
  const vehicleModels = new Map();
  // Mancha en el suelo bajo el dron (la escena no usa mapas de sombras) y lo que ven el tráfico
  // y los peatones mientras vuela: un coche muy por encima de la calle.
  const shadow = airShadow();
  scene.add(shadow);
  const ghost = {};
  let roofScan, roofWanted = false;
  let first = true;
  let berth;
  let explorer;
  let guide;
  function startTour() {
    nav.cancel();
    guide?.cancel();
    if (!auto.start(car)) {
      Object.assign(car,createCar(world.data.start,car.spec),{air:null,tunnel:null,level:undefined});
      first=true;
      auto.start(car);
    }
  }
  function toggleTour() {
    if (nav.open || explorer.paused || explorer.photo) return;
    if (vehicle !== 'tuktuk' || explorer.walking) {choose('tuktuk');return;}
    guide.cancel();
    if (auto.active) auto.stop();
    else startTour();
  }
  document.getElementById('guide-tour').onclick = toggleTour;
  const parking = () => ({ x: car.x, z: car.z, heading: car.heading, tunnel: car.tunnel, level: car.level });
  let ashore = parking();
  const vehicleShortcuts = createVehicleShortcuts((id) => { if (!nav.open) choose(id); });
  function prepareVehicle(id) {
    if (!vehicleModels.has(id)) vehicleModels.set(id, vehicleModel(id));
    return vehicleModels.get(id);
  }
  // Anticipar sólo el vehículo señalado. No reservar todos los modelos en móvil.
  for (const button of document.querySelectorAll('[data-vehicle]')) {
    const prepare = () => {
      const id = button.dataset.vehicle;
      if (id === vehicle || !Object.hasOwn(VEHICLES,id) || vehicleModels.has(id)) return;
      const next = prepareVehicle(id);
      if (renderer.extensions.has('KHR_parallel_shader_compile')) {
        renderer.compileAsync(next, camera, scene).catch(() => {});
      }
    };
    button.addEventListener('pointerenter',prepare);
    button.addEventListener('focus',prepare);
  }
  let trials; // pruebas contra el reloj; se crean más abajo
  function choose(id) {
    if (id !== vehicle) car.hop = null;
    vehicleShortcuts.cancel();
    explorer?.leaveModes();
    auto.stop();
    guide?.cancel();
    const turbo = id === TURBO_DRONE.id;
    if (id === vehicle && id === 'tuktuk') { startTour(); return; }
    if ((!turbo && !Object.hasOwn(VEHICLES, id)) || id === vehicle) return;
    rideMotion.reset();
    boatRide.reset();
    brakeLights = false;
    setIndicator(0);
    if (museumView) visitPeral(false);
    if (car.spec.water) {
      berth = { x: car.x, z: car.z, heading: car.heading };
      Object.assign(car, createCar(ashore, car.spec), ashore);
      wake.reset();
      first = true;
    } else if (!car.air) ashore = parking();
    vehicle = id;
    if (model) scene.remove(model);
    const modelId = turbo ? 'dron' : id;
    model = prepareVehicle(modelId);
    scene.add(catchShade(model));
    car.spec = turbo ? TURBO_DRONE : VEHICLES[id];
    if (car.spec.water) {
      launchBoat(world, car, berth);
      nav.cancel();
      first = true;
    } else if (car.spec.fly) {
      // El dron despega de donde esté el coche; al dejarlo, el coche se posa donde quepa.
      if (!car.air) takeOff(world, car);
      // Los modelos propios (torres, cúpulas) suben la azotea que debe respetar el dron: se miden por trozos.
      scanRoofs();
    } else if (car.air) land(world, car);
    document.body.dataset.mode = modelId;
    if (id === 'tuktuk') startTour();
    document.getElementById('turbo-mode').hidden = !turbo;
    showFly();
    // Uno más grande puede no caber donde estaba el anterior.
    if (!car.spec.water && !car.air && carBlocked(world, car.x, car.z, car.heading, car.spec.half, car.tunnel, car.level, car.spec.bike)) {
      resetCar(world, car);
    }
    for (const button of document.querySelectorAll('[data-vehicle]')) button.setAttribute('aria-pressed', button.dataset.vehicle === id);
    if (!turbo) {
      try { localStorage.setItem('vehiculo', id); } catch { /* sin almacenamiento */ }
    }
  }
  // Se pide aquí y se hace en el primer fotograma: al arrancar con el dron guardado, la ciudad viva aún no existe.
  function scanRoofs() { roofWanted = true; }
  function startRoofScan() {
    roofWanted = false;
    roofScan ??= createRoofScan(world, scene.children.filter((c) => c.isGroup && c.children.length <= 100 && ![city, life.group, cityLife.group, harbour.group, streetlife.group, traffic.group, people.group, guide?.group, nav.group, trials?.group, model].includes(c)));
  }
  // El Tesla vuela: con G (o el botón «Volar») despega y se maneja como el dron, más rápido y más alto;
  // con G otra vez se posa donde esté.
  const TESLA_AIR = { ...VEHICLES.tesla, name: 'Tesla volador', fly: true, top: 32, accel: 10, back: 8, brake: 12, turn: 1.7, grip: 3, climb: 8, sink: 7, ceiling: 180, floor: 1.5 };
  const flyButton = document.getElementById('tesla-fly');
  function showFly() {
    if (!flyButton) return;
    flyButton.hidden = vehicle !== 'tesla' || Boolean(car.spec.water);
    flyButton.textContent = car.air ? '🛬 Aterrizar (G)' : '🛫 Volar (G)';
  }
  function toggleTeslaFlight() {
    if (vehicle !== 'tesla' || explorer.walking || auto.active) return;
    car.hop = null;
    rideMotion.reset();
    setIndicator(0);
    if (car.air) {
      land(world, car);
      car.spec = VEHICLES.tesla;
      if (carBlocked(world, car.x, car.z, car.heading, car.spec.half, car.tunnel, car.level)) resetCar(world, car);
    } else {
      car.spec = TESLA_AIR;
      takeOff(world, car);
      scanRoofs();
    }
    document.body.dataset.mode = car.air ? 'dron' : 'tesla';
    showFly();
  }
  flyButton?.addEventListener('click', (event) => { event.currentTarget.blur(); toggleTeslaFlight(); });
  const reset = () => {
    car.hop = null;
    if (trials?.recover()) return;
    explorer?.leaveModes();
    auto.stop();
    guide?.cancel();
    rideMotion.reset();
    boatRide.reset();
    setIndicator(0);
    first = true;
    if (car.spec.water) {
      launchBoat(world, car);
      wake.reset();
      return;
    }
    resetCar(world, car);
    if (vehicle === 'tuktuk') startTour();
    if (car.air) takeOff(world, car);
  };
  const cycle = () => {
    const ids = Object.keys(VEHICLES);
    choose(ids[(ids.indexOf(vehicle) + 1) % ids.length]);
  };
  for (const button of document.querySelectorAll('[data-vehicle]')) {
    button.addEventListener('click', () => { choose(button.dataset.vehicle); button.blur(); });
  }
  document.getElementById('boat-reset').addEventListener('click', (event) => { reset(); event.currentTarget.blur(); });
  let saved;
  try { saved = localStorage.getItem('vehiculo'); } catch { /* sin almacenamiento */ }
  choose(pickVehicle(saved));

  const mini = document.getElementById('minimap');
  const mg = mini.getContext('2d');
  const SCALE = 0.9;
  const plan = createPlan(world, SCALE);

  const keys = new Set();
  const rideCamera = createRideCamera(world);
  const cameraButton = document.getElementById('drive-camera');
  const cameraModes = ['Cerca', 'Lejos', 'Auto'];
  let cameraMode = 0;
  function cycleCamera() {
    cameraMode = (cameraMode + 1) % cameraModes.length;
    const name = cameraModes[cameraMode];
    cameraButton.textContent = name;
    cameraButton.setAttribute('aria-label', `Cámara ${name.toLowerCase()}. Cambiar modo (C)`);
    rideCamera.reset();
  }
  cameraButton.addEventListener('click', (event) => {
    cycleCamera();
    event.currentTarget.blur();
  });

  let silent = false;
  try { silent = localStorage.getItem('silencio') === 'si'; } catch { /* sin almacenamiento */ }
  const sound = createSound({ muted: silent });
  const ambient = createAmbient(world, sound);
  const life = setupLiveCity({world,scene,traffic,people,ambient,cityLife,streetlife});
  // Radio del coche (B o el botón): apagada y cuatro emisoras de música sintetizada.
  let savedStation = 0;
  try { savedStation = Number(localStorage.getItem('emisora')) || 0; } catch { /* sin almacenamiento */ }
  const radio = createRadio(sound, { initial: savedStation });
  const radioButton = document.getElementById('radio');
  const showRadio = () => {
    radioButton.textContent = '📻 ' + radio.label;
    radioButton.setAttribute('aria-pressed', String(radio.station > 0));
  };
  function nextStation() {
    sound.unlock();
    radio.next();
    showRadio();
    try { localStorage.setItem('emisora', String(radio.station)); } catch { /* sin almacenamiento */ }
  }
  const radioOn = () => !sound.muted && !explorer.walking && vehicle !== 'bici' && vehicle !== 'dron' && !museumView && !visits.paused && !welcome?.visible;
  const narrating = () => routes.narrating || !!guide?.playing || cinematic.narrating || yesterday.narrating || !!globalThis.speechSynthesis?.speaking;
  radioButton.addEventListener('click', () => { nextStation(); radioButton.blur(); });
  showRadio();
  guide = createGuide({scene, world, car, sound, auto, tours, current:()=>vehicle});
  explorer = createExplorer({ world, scene, camera, renderer, daylight, car, keys, tours, nav, traffic, auto, guide,
    choose, current: () => vehicle, getModel: () => model, visual,
    resetCamera: () => { first = true; if (museumView) visitPeral(false); } });
  const muteButton = document.getElementById('mute');
  const showMute = () => {
    muteButton.textContent = sound.muted ? '🔇 Sin sonido' : '🔊 Sonido';
    muteButton.setAttribute('aria-pressed', !sound.muted);
  };
  function toggleSound() {
    sound.setMuted(!sound.muted);
    guide.cancel();
    if (!sound.muted) auto.restartCommentary();
    showMute();
    try { localStorage.setItem('silencio', sound.muted ? 'si' : 'no'); } catch { /* sin almacenamiento */ }
  }
  showMute();
  const welcome = createWelcome({ current: () => vehicle, choose, daylight, sound, toggleSound, explorer });
  // Mantén intacta la vista del jugador, incluso en primera persona.
  const savedEye=camera.position.clone(), savedRotation=camera.quaternion.clone();
  function fly(from,to,t,dt) {
    const pose=flightPose(from,to,t,world.heightAt);
    savedEye.copy(camera.position);
    savedRotation.copy(camera.quaternion);
    camera.position.set(pose.x,pose.y,pose.z);
    camera.lookAt(...pose.look);
    const markers=guide.group.visible, path=nav.group.visible;
    guide.group.visible=nav.group.visible=false;
    try {
      sea.update(dt);
      daylight.update(0);
      updateNight(dt);
      visual.update(dt,{});
      updateDistricts();
      city.userData.blocks.update(camera.position,camera.far);
      city.userData.ground.update(camera.position,camera.far,Infinity,camera.far <= 800 ? 3 : 6,450);
      visual.updateShadows(dt);
      visual.render();
      modelStreaming.update(camera);
    } finally {
      guide.group.visible=markers;
      nav.group.visible=path;
      camera.position.copy(savedEye);
      camera.quaternion.copy(savedRotation);
    }
  }
  const discoveries = createDiscoveries(world.data.roads);
  const visits = createVisits({ beginTravel:()=>enterExperience(true), discoveries, guide, nav, auto, car, keys, renderer, sound, explorer, fly, compareHistory:id=>yesterday.open(id) });
  const gameOptions = document.getElementById('options');
  function enterExperience(keepVehicle=false) {
    keys.clear();
    vehicleShortcuts.cancel();
    if (welcome.visible) welcome.play(false,keepVehicle);
    if (gameOptions.open) gameOptions.close();
  }
  let returnHome, markersVisible, pathVisible;
  const flightLabels=[];
  const observer={x:0,z:0,level:1e4,heading:0,speed:0,vx:0,vz:0,spec:VEHICLES.dron,air:true};
  renderer.domElement.classList.add('flight-world');
  const cinematic = createCinematic({world,car,traffic,camera,
    async recordFlight(done){
      const {record}=await import('./film-studio.js');
      return record(renderer.domElement,done);
    },
    async makeStudio(){
      const {studio}=await import('./film-studio.js');
      return (exit,project)=>studio({camera,renderer,daylight,visual,weather:weatherSelect,exit},project);
    },
    onStart() {
      stopRecording?.();
      returnHome=welcome.visible;
      enterExperience(true);
      for (const child of city.children) if(child.isSprite && child.visible) {
        flightLabels.push(child);
        child.visible=false;
      }
      markersVisible=guide.group.visible;
      pathVisible=nav.group.visible;
      guide.group.visible=nav.group.visible=false;
      document.body.classList.add('flight-playing');
      radio.update(false,false);
      sound.update(vehicle,0,0,car.spec.top);
      sound.setSkid(0);
    },
    onEnd() {
      document.body.classList.remove('flight-playing');
      for (const label of flightLabels) label.visible=true;
      flightLabels.length=0;
      guide.group.visible=markersVisible;
      nav.group.visible=pathVisible;
      first=true;
      keys.clear();
      if(returnHome)welcome.open(true);
      else explorer.open();
    }
  });
  addEventListener('pagehide',discoveries.flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) discoveries.flush();});
  const routes = createCustomRoutes({car,watch:id=>visits.watch(id),
    optimizeOrder: points=>optimizeRoads(nav,car,points),
    travelRoute(point,stop) {
      enterExperience();
      challenges.pause();
      auto.stop();
      guide.cancel();
      tours.stop();
      if(car.air || car.spec.water || vehicle==='tuktuk') choose('coche');
      if(stop?.mode==='bike' && (vehicle!=='bici'||explorer.walking)) choose('bici');
      if(stop?.mode==='walk' && !explorer.walking) explorer.walk();
      if(!nav.go({...point,customRoute:true,onArrival:goal=>routes.update(goal,true)},car)) return false;
      const {x,z}=nav.route.goal;
      return {x,z,radius:22};
    },
    cancelTravel(){ if(nav.destination?.customRoute) nav.cancel(); }
  });
  const stories = createStories(guide,routes,visits.watch);
  const yesterday = createYesterday({onView(stop){
    tourist.close();
    document.getElementById('visits').close();
    enterExperience(true);
    routes.cancel();
    challenges.pause();
    explorer.moveTo({...stop,y:world.groundAt(stop.x,stop.z)+stop.altitude},'dron');
  }});
  const tourist = createTouristMap({world,car,guide,routes,discoveries,
    onPlanStart(plan) { if(plan.profile.id==='nocturna') daylight.setHour(21.5); },
    compareHistory:id=>yesterday.open(id),travel(place) {
    routes.cancel();
    enterExperience();
    explorer.visitBeacon(place);
  }});
  const trialLabels = [];
  const weatherSelect = document.getElementById('weather');
  trials = createTrials({ world, graph: nav.graph, car, sea, traffic, sound, lamps: traffic.lamps, vehicleModel, prepare: catchShade,
    moveTo: (at, id) => explorer.moveTo(at, id), current: () => vehicle,
    busy: () => auto.active || explorer.walking,
    setHour(hour) {
      const before=daylight.hour;
      daylight.setHour(hour);
      return before;
    },
    // Devuelve el tiempo que hacía, para dejarlo igual al acabar.
    setWeather(value) {
      const before = weatherSelect.value;
      weatherSelect.value = value;
      weatherSelect.onchange({ target: weatherSelect });
      return before;
    },
    onStart() {
      routes.cancel();
      enterExperience(true);
      challenges.pause();
      auto.stop();
      // Las carreras son por tierra: si el Tesla va volando, se posa.
      if (vehicle === 'tesla' && car.air) toggleTeslaFlight();
      car.hop = null;
      guide.cancel();
      tours.stop();
      nav.cancel();
      // Los rótulos de los monumentos taparían aros y balizas.
      for (const child of city.children) if (child.isSprite && child.visible) { trialLabels.push(child); child.visible = false; }
    },
    onEnd() { for (const child of trialLabels.splice(0)) child.visible = true; },
  });
  scene.add(trials.group);
  const challenges = createChallenges({world,car,guide,nav,trials,onStart() {
    trials.stop();
    routes.cancel();
    enterExperience();
    if (car.air || car.spec.water) choose('coche');
    auto.stop();
    guide.cancel();
    tours.stop();
  }});
  addEventListener('cartagena-photo',e=>challenges.photo(e.detail.ids));
  const experiences={cinema:cinematic,tourist,missions:challenges,stories,yesterday,
    planner:{open:()=>tourist.open(true)}};
  let restoreRoute=true, discoveryTime=0, tripTime=0, tripDistance=0, tripMode;
  for(const button of document.querySelectorAll('[data-mode]')) {
    if(experiences[button.dataset.mode])button.onclick=()=>experiences[button.dataset.mode].open();
  }
  document.getElementById('home').onclick = () => {
    document.getElementById('options').close();
    keys.clear();
    vehicleShortcuts.cancel();
    welcome.open(true);
  };
  muteButton.addEventListener('click', () => { toggleSound(); muteButton.blur(); });
  const ring = () => { if (vehicle === 'bici') sound.bell(); };
  // Salto del Tesla (E, LB o el botón): pasa por encima de varios coches con una vuelta entera y suelta gas.
  const jets = createJets();
  scene.add(jets.mesh);
  const jump = (steer = 0) => {
    if (vehicle !== 'tesla' || car.air || auto.active || explorer.walking || (trials.active && !trials.running)) return;
    if (startHop(world, car, steer)) sound.gas(1.3);
  };
  // LB (-1) y RB (1) del mando: pedales en la prueba de resistencia; LB salta en el Tesla.
  const shoulder = (side) => {
    if (trials.press(side)) return true;
    if (side > 0 || vehicle !== 'tesla' || car.air || explorer.walking || auto.active) return false;
    jump(held('KeyA', 'ArrowLeft') - held('KeyD', 'ArrowRight'));
    return true;
  };
  document.getElementById('touch-jump').addEventListener('pointerdown', (event) => { event.preventDefault(); jump(); });
  // Alto de lo que haya bajo el coche mientras salta: así no cae encima de nadie.
  function underneath() {
    const body = { x: car.x, z: car.z, fx: Math.sin(car.heading), fz: Math.cos(car.heading), hw: car.spec.half[0], hl: car.spec.half[1] };
    const below = (other) => other.active && Math.abs(other.x - car.x) < 9 && Math.abs(other.z - car.z) < 9 && overlap(other, body);
    return traffic.buses.some(below) ? 3.3 : traffic.cars.some(below) || trials.under(body) ? 1.6
      : carBlocked(world, car.x, car.z, car.heading, car.spec.half, car.tunnel, car.level) ? 1.3 : 0; // un banco, una farola…
  }
  // El navegador exige una pulsación antes de dejar sonar nada.
  for (const type of ['keydown', 'pointerdown']) addEventListener(type, () => {
    if (!modelDialog && !welcome.visible && !visits.paused) sound.unlock();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sound.context?.suspend();
    else if (!modelDialog && !welcome.visible && !visits.paused) sound.context?.resume();
  });
  // Interfaz simplificada por defecto: calle, mapa, velocidad y balizas. El ojo (o la tecla O)
  // abre la ayuda con el resto de controles. El modo fotografía usa `clean` para ocultarlo todo.
  const helpButton = document.getElementById('ui-toggle');
  const toggleHelp = () => {
    const simple = document.body.classList.toggle('simple');
    helpButton.setAttribute('aria-pressed', String(!simple));
  };
  helpButton.addEventListener('click', (e) => { toggleHelp(); e.currentTarget.blur(); });
  // El minimapa abre el mapa con destinos: en el móvil no hay tecla N.
  let stopRecording,recordTimer;
  const filmStatus=document.createElement('output');
  filmStatus.className='film-status';filmStatus.hidden=true;
  document.body.append(filmStatus);
  function messageFilm(text){
    filmStatus.hidden=false;filmStatus.textContent=text;
    clearTimeout(recordTimer);
    if(!stopRecording)recordTimer=setTimeout(()=>filmStatus.hidden=true,3000);
  }
  addEventListener('keydown',async event=>{
    if(event.repeat||!['F8','F9'].includes(event.code))return;
    if(event.code==='F9'&&stopRecording){event.preventDefault();stopRecording();return;}
    if(welcome.visible||cinematic.active||document.querySelector('dialog[open]'))return;
    event.preventDefault();
    try{
      const {capture,record}=await import('./film-studio.js');
      if(event.code==='F8')messageFilm('Cine · Punto '+capture(camera,event.shiftKey)+' guardado');
      else{
        stopRecording=record(renderer.domElement,()=>{stopRecording=null;messageFilm('Grabación finalizada');});
        messageFilm('● Grabando · F9 para terminar');
      }
    }catch(e){messageFilm(e.message);}
  });
  mini.title = 'Abrir el mapa con destinos (N)';
  mini.style.cursor = 'pointer';
  mini.addEventListener('click', () => document.getElementById('map-open').click());
  addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.target?.closest?.('input, textarea, select, [contenteditable], dialog')) return;
    if (explorer.paused) return;
    if (explorer.photo) {
      if (event.code === 'Escape') explorer.exitPhoto();
      else keys.add(event.code);
      return;
    }
    if (event.code === 'KeyP') { explorer.open(); return; }
    if (event.code === 'KeyV' && !event.repeat) { explorer.toggleView(); return; }
    if (event.code === 'KeyF' && !event.repeat) { explorer.capture(); return; }
    if (event.code === 'KeyT' && !event.repeat) { toggleTour(); return; }
    if (event.code === 'KeyG' && !event.repeat) { toggleTeslaFlight(); return; }
    if (event.code === 'Space' && event.target?.closest?.('button')) return;
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
    keys.add(event.code);
    if (event.code === 'KeyR') reset();
    if (event.code === 'KeyC' && !event.repeat) cycleCamera();
    if (!event.repeat && !car.air && !car.spec.water && !explorer.walking) {
      if (event.code === 'KeyJ') setIndicator(1);
      if (event.code === 'KeyK') setIndicator(2);
      if (event.code === 'KeyL') setIndicator(-1);
    }
    if (!event.repeat && (event.code === 'KeyQ' || event.code === 'KeyE') && !trials.press(event.code === 'KeyQ' ? -1 : 1) && event.code === 'KeyE') {
      jump(held('KeyA', 'ArrowLeft') - held('KeyD', 'ArrowRight'));
    }
    if (event.code === 'KeyM' && !event.repeat) toggleSound();
    if (event.code === 'KeyB' && !event.repeat) nextStation();
    if (event.code === 'KeyH' && !event.repeat) ring();
    if (event.code === 'KeyO' && !event.repeat) toggleHelp();
    vehicleShortcuts.keydown(event);
  });
  addEventListener('keyup', (event) => keys.delete(event.code));
  addEventListener('blur', () => { keys.clear(); vehicleShortcuts.cancel(); });
  for (const button of document.querySelectorAll('[data-key]')) {
    const code = button.dataset.key;
    button.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      if(code==='ArrowDown')keys.delete('ArrowUp');
      if(code==='ArrowUp' && document.body.classList.contains('cv-assist') && keys.has(code))keys.delete(code);
      else keys.add(code);
    });
    for (const type of ['pointerup', 'lostpointercapture', 'pointercancel']) button.addEventListener(type, () => {
      if(code!=='ArrowUp'||type==='pointercancel'||!document.body.classList.contains('cv-assist'))keys.delete(code);
    });
  }
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  const held = (...codes) => (codes.some((c) => keys.has(c)) ? 1 : 0);
  const pad = createPad({
    onFirstPerson: explorer.toggleView, onPhoto: explorer.capture,
    onCamera: cycleCamera,
    onReset: reset,
    onVehicle: cycle,
    onHorn: ring,
    onShoulder: shoulder,
    onMap: () => nav.toggleMap(),
    onRoute: () => nav.cancel('Ruta cancelada.'),
    onStatus: (text) => { padEl.textContent = text; },
  });
  // Joystick y botones en pantallas táctiles; las flechas de siempre siguen en #touch.
  const mando = creaMando({ keys, acciones: {
    camara: cycleCamera, vista: explorer.toggleView, salto: jump, timbre: ring,
    posar: () => toggleTeslaFlight(),
    montar: () => { explorer.stopWalking(); keys.clear(); },
  } });
  const volante = {}, tactil = matchMedia('(pointer: coarse)');
  const movil = creaMovil({ recoloca: () => { keys.clear(); reset(); }, enseña: toggleHelp });
  const input = (dt) => {
    const keyboard = {
      throttle: held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown'),
      steer: held('KeyA', 'ArrowLeft') - held('KeyD', 'ArrowRight'),
      handbrake: keys.has('Space'),
    };
    mando.viste(explorer.walking ? 'pie' : car.air && vehicle === 'tesla' ? 'vuelo' : document.body.dataset.mode);
    const libre = explorer.walking || car.air || car.spec.water;
    const stick = libre ? mando.lee() : suaviza(volante, mando.lee(), car.speed, dt, trials.running ? Infinity : undefined);
    car.perdona = tactil.matches; // en pantallas táctiles, rozar una pared no deja el coche clavado
    if (!car.air) return mergeInput(mergeInput(keyboard, stick), pad.read());
    // Dron: Espacio o E suben, Shift o Q bajan (Ctrl+W cerraría la pestaña).
    return flightInput(flightInput({ ...keyboard, rise: held('Space', 'KeyE'), fall: held('ShiftLeft', 'ShiftRight', 'KeyQ') }, stick), pad.read());
  };

  function ground(x, z) {
    return Math.max(world.groundAt(x, z, car.tunnel, car.level), SEA_LIMIT) + 0.22;
  }
  const skid = createSkid(ground);
  scene.add(skid.group);
  const eye = new THREE.Vector3();
  const target = new THREE.Vector3();

  function placeAutoCamera(dt, y) {
    if (cameraMode !== 2 || explorer.walking || !rideCamera.update(car, y, dt, eye)) return false;
    if (first) camera.position.copy(eye);
    else {
      camera.position.lerp(eye, 1 - Math.exp(-4.6 * dt));
      if (!rideCamera.clear(car, y, camera.position)) camera.position.copy(eye);
    }
    first = false;
    target.set(car.x + Math.sin(car.heading) * 1.8, y + 1.25, car.z + Math.cos(car.heading) * 1.8);
    camera.lookAt(target);
    return true;
  }

  // Cámara del dron: más lejos y más alta, y no atraviesa edificios ni terreno.
  const airEye = { x: 0, y: 0, z: 0 };
  function placeDroneCamera(dt) {
    if (placeAutoCamera(dt, car.air.y)) return;
    const [back, up] = cameraMode === 1 ? [26, 14] : car.spec.camera;
    droneCamera(world, car, back, up, airEye);
    eye.set(airEye.x, airEye.y, airEye.z);
    if (first) camera.position.copy(eye);
    else {
      camera.position.lerp(eye, 1 - Math.exp(-9 * dt));
      // El suavizado corta esquinas: si ha dejado la cámara dentro de algo, va directa a su sitio.
      if (inside(world, camera.position.x, camera.position.y, camera.position.z)) camera.position.copy(eye);
    }
    first = false;
    target.set(car.x + Math.sin(car.heading) * 6, car.air.y + 0.4, car.z + Math.cos(car.heading) * 6);
    camera.lookAt(target);
  }

  // Acerca la cámara si entre ella y el coche hay una fachada.
  function placeCamera(dt, y) {
    if (car.air) return placeDroneCamera(dt);
    if (auto.current?.centre) {
      const {id,centre:[x,z]} = auto.current;
      const [radius, rise, bearing, focus] = {
        cavite:[32,14,0.2,7], museonaval:[55,22,0.5,6], palacio:[48,25,0.58,10],
        castillo:[85,48,0.15,10], arqua:[92,34,0.3,4], teatro:[55,72,-2.3,3],
      }[id];
      const angle = bearing + (14-auto.remaining)*0.024;
      const base = world.heightAt(x,z);
      camera.position.set(x+Math.sin(angle)*radius,base+rise,z+Math.cos(angle)*radius);
      camera.lookAt(x,base+focus,z);
      first=true;
      return;
    }
    if (placeAutoCamera(dt, y)) return;
    // La bajada entre muros no tiene techo: allí la cámara lejana sigue valiendo hasta cerca de la boca.
    const roofed = car.tunnel && tunnelFrame(car.tunnel, car.x, car.z).s > car.tunnel.open - 25;
    const far = cameraMode === 1 && !roofed;
    const [back, up] = far ? [22, 16] : car.spec.camera;
    const fx = Math.sin(car.heading);
    const fz = Math.cos(car.heading);
    let reach = back;
    for (let d = 1; d <= back; d += 0.5) {
      if (!far && !car.tunnel && world.buildingAt(car.x - fx * d, car.z - fz * d)) {
        reach = Math.max(2.5, d - 1);
        break;
      }
    }
    const x = car.x - fx * reach;
    const z = car.z - fz * reach;
    eye.set(x, Math.max(y + up + (back - reach) * 0.35, (car.spec.water ? sea.heightAt(x, z) : ground(x, z)) + 1.5), z);
    if (car.tunnel) {
      // La cámara no sale del hueco del túnel.
      const { s, side } = tunnelFrame(car.tunnel, x, z);
      const limit = car.tunnel.half - 0.5;
      const back2 = Math.max(-limit, Math.min(limit, side)) - side;
      eye.x -= car.tunnel.u[1] * back2;
      eye.z += car.tunnel.u[0] * back2;
      if (s > car.tunnel.open - 1) eye.y = Math.min(eye.y, tunnelFloor(car.tunnel, s) + TUNNEL_HEIGHT - 0.6);
    }
    if (first) camera.position.copy(eye);
    else camera.position.lerp(eye, 1 - Math.exp(-7 * dt));
    first = false;
    const look = explorer.walking ? 1.2 : 6;
    target.set(car.x + fx * look, y + (explorer.walking ? 1.26 : 1.4), car.z + fz * look);
    camera.lookAt(target);
  }

  function drawMinimap() {
    if (document.body.classList.contains('clean')) return;
    mg.save();
    mg.fillStyle = '#1f6f8b';
    mg.fillRect(0, 0, mini.width, mini.height);
    mg.translate(mini.width / 2, mini.height / 2);
    plan.draw(mg, car.x, car.z, mini.width, mini.height);
    mg.rotate(Math.PI - car.heading);
    mg.fillStyle = '#c8232c';
    mg.strokeStyle = '#fff';
    mg.lineWidth = 2;
    mg.beginPath();
    mg.moveTo(0, -10);
    mg.lineTo(7, 8);
    mg.lineTo(-7, 8);
    mg.closePath();
    mg.fill();
    mg.stroke();
    mg.restore();
    guide.minimap(mg,SCALE);
    nav.drawMinimap(mg, car, SCALE);
    visits.minimap(mg,SCALE);
  }

  function drawHud() {
    const speed = String(Math.round(Math.abs(car.speed) * 3.6));
    if(speedEl.textContent!==speed) speedEl.textContent=speed;
    // Altitud sobre lo que tenga debajo (suelo, mar o azotea); solo se ve con el dron.
    if (car.air) altEl.textContent = Math.round(car.air.agl);
    const near = car.spec.water ? null : world.nearestRoad(car.x, car.z, 2);
    const street = car.spec.water ? 'Bahía de Cartagena' : car.tunnel ? car.tunnel.n : near && near.d < 12 ? near.road.n ?? '' : '';
    if(streetEl.textContent!==street) streetEl.textContent=street;
    let mark;
    for (const m of world.data.landmarks) {
      const d = (m.x - car.x)**2 + (m.z - car.z)**2;
      if (!mark || d < mark.d) mark = { m, d };
    }
    const place = mark ? `${mark.m.n} · ${Math.round(Math.sqrt(mark.d))} m` : '';
    if(placeEl.textContent!==place) placeEl.textContent=place;
    drawClock();
  }

  function drawClock() {
    const time = clockLabel(daylight.hour);
    if (clockEl.textContent !== time) {
      clockEl.textContent = time;
      clockEl.setAttribute('aria-label', `Hora del juego ${time}. Pasar al siguiente momento del día`);
    }
  }

  function updateNight(dt) {
    beaconTime += dt;
    const level = THREE.MathUtils.smoothstep(1 - daylight.state.day, 0.24, 0.68);
    furniture.userData.setNight(level);
    editedFurniture.userData.setNight?.(level);
    reyCourt.userData.setNight(level);
    bahiaEdificios.userData.setNight(level);
    seamarks.userData.setNight(level, beaconTime);
    traffic.setNight(level);
    heritage.update(camera.position, level);
    lightVehicle(model, headlights, level, brakeLights, direction, (beaconTime - signalTime) % 0.72 < 0.36);
  }

  let last = performance.now();
  let frames = 0, pausedFlightAt=-Infinity;
  const neutral = { throttle: 0, steer: 0, handbrake: false };
  addEventListener('resize',()=>{pausedFlightAt=-Infinity;});
  function update(dt, visualDt = dt) {
    daylight.update(visualDt);
    sea.update(visualDt);
    marine.update(dt, car);
    portPlaza.userData.update(visualDt);
    peralButton.hidden = !museumView && !peralNearby();
    if (museumView) {
      const [x,z] = SALA_PERAL.camera;
      const y = world.heightAt(x,z) + 2.4;
      camera.position.set(x,y,z);
      camera.up.set(0,1,0);
      camera.lookAt(SALA_PERAL.look[0],y+0.18,SALA_PERAL.look[1]);
      return;
    }
    const drive = trials.drive(input(dt), dt);
    movil.paso(dt, { pide: drive.throttle, velocidad: car.speed, conduce: !auto.active && !explorer.walking && !car.air && !car.hop && !trials.active });
    if (auto.active) auto.update(car,dt);
    else if (explorer.walking) explorer.stepWalk(drive, dt);
    else if (car.air) stepDrone(world, car, drive, dt);
    else if (car.spec.water) stepBoat(world, car, drive, dt);
    else if (car.hop) {
      // En el aire conserva la inercia: ni gas, ni volante, ni freno. Las fachadas siguen parándolo.
      const { vx, vz } = car;
      stepCar(world, car, neutral, dt);
      if (!car.hit) Object.assign(car, { vx, vz });
      const fall = stepHop(car, car.level, underneath(), dt);
      if (fall) {
        sound.gas(0.4);
        if (carBlocked(world, car.x, car.z, car.heading, car.spec.half, car.tunnel, car.level)) resetCar(world, car);
      }
    } else stepCar(world, car, drive, dt);
    trials.step(dt);
    const { wet, storm } = visual.climate;
    setRain(visual.climate.rain);
    const sliding = !auto.active && !explorer.walking && !car.air && !car.spec.water && !car.hit && !car.hop ? car.slip ?? 0 : 0;
    sound.setSkid(skid.update(car, sliding, dt, { wet, day: daylight.state.day }), wet);
    sound.setStorm(car.tunnel ? storm * 0.2 : storm);
    if (roofWanted) startRoofScan();
    if (roofScan && !roofScan.done) roofScan.step(4);
    const seen = car.air || car.spec.water || car.hop?.h > 1.2 ? Object.assign(ghost, car, { level: 1e4 }) : car;
    performancePanel.trafficStart();
    traffic.setHour(daylight.hour);
    traffic.update(dt, auto.active ? {...seen} : seen, walkers);
    streetlife.update(dt, seen, daylight.hour);
    cityLife.update(dt,seen,daylight.hour);
    life.update(dt,seen,daylight.hour);
    harbour.update(dt);
    trains.userData.update(dt);
    terminal.userData.update(dt);
    people.update(dt, seen, streetVehicles,daylight.hour);
    contacts(camera.position,car,model,visual.climate.wet,daylight.state.day);
    performancePanel.trafficEnd();
    const driving = !explorer.walking && !car.air && !car.spec.water;
    const pose = driving ? rideMotion.update(car, auto.active || car.hop ? neutral : drive, dt) : null;
    brakeLights = pose?.braking ?? false;
    if (!driving && direction) setIndicator(0);
    if (driving && Math.abs(direction) === 1) {
      signalTurn = Math.max(0, signalTurn + car.turning * direction * dt);
      if (signalTurn > 0.38 && Math.abs(car.turning) < 0.13) setIndicator(0);
    }
    sound.update(explorer.walking ? 'bici' : car.air ? 'dron' : vehicle, explorer.walking ? 0 : car.speed, drive.throttle, car.spec.top,
      car.air ? Math.min(1, car.air.agl / car.spec.ceiling) : car.spec.water && car.aloft ? 1 : 0, pose?.surface);
    // La radio suena dentro de un vehículo de motor, no a pie ni en bici ni con el dron.
    radio.update(radioOn(),narrating());
    guide.update(dt,explorer.walking,explorer.photo,visits.target);
    visits.update();
    nav.update(dt, car, car.spec.top);
    ambient.update(dt, car, daylight.hour, narrating(),camera,streetVehicles);
    explorer.check(dt);
    if (explorer.walking) {
      const y = ground(car.x,car.z);
      explorer.walkView(y,dt);
      if (!explorer.interior) placeCamera(dt,y);
      return;
    }
    if (car.air) {
      // El dron: inclinado al avanzar, con las hélices girando y su mancha en el suelo.
      const { y: height, agl, pitch, roll } = car.air;
      model.position.set(car.x, height, car.z);
      model.rotation.set(pitch, car.heading, roll, 'YXZ');
      spinRotors(model, dt, 60 + (20 * Math.abs(car.speed)) / car.spec.top);
      shadow.visible = true;
      shadow.position.set(car.x, height - agl + 0.25, car.z);
      shadow.scale.setScalar(0.9 + Math.min(agl, 40) * 0.05);
      shadow.material.opacity = 0.4 * Math.max(0.1, 1 - agl / 60);
      if (explorer.interior) explorer.view(height);
      else placeCamera(dt, height);
      return;
    }
    shadow.visible = false;
    jets.update(car, car.hop ? ground(car.x, car.z) + car.hop.h : 0, dt, { day: daylight.state.day, height: renderer.domElement.height });
    model.animate?.(dt,car.speed,car.turning);
    if (!car.spec.water) rollWheels(model, car.speed, dt, auto.active ? car.turning ?? 0 : drive.steer, Boolean(drive.handbrake && car.slide > 0));
    if (car.spec.water) {
      const ride = boatRide.update(car, visualDt);
      const { y, pitch, roll } = ride;
      if (ride.slam > 1.5) sound.splash(Math.min(1, ride.slam / 9));
      model.position.set(car.x, y, car.z);
      model.rotation.set(pitch, car.heading, roll, 'YXZ');
      wake.update(car, visualDt, ride);
      if (explorer.interior) explorer.view(y);
      else placeCamera(dt, ride.view);
      return;
    }
    const { y, pitch, roll } = pose, { hop } = car, lift = hop?.h ?? 0;
    model.position.set(car.x, y + lift, car.z);
    model.rotation.set(pitch + (hop?.pitch ?? 0), car.heading + (hop?.yaw ?? 0), roll);
    animateRide(model, pose);
    if (explorer.interior) explorer.view(y + lift);
    else placeCamera(dt, y + lift * 0.5);
  }
  // Un único visor por visita. Al cerrarlo se destruye el contexto del diorama.
  let modelDialog;
  addEventListener('city-models',({detail})=>{
    if(modelDialog || detail!==guide.active?.id)return;
    const modal=document.createElement('dialog'), frame=document.createElement('iframe');
    modal.className='city-models';
    frame.title='Cartagena en miniatura';
    frame.src='./miniatura.html?site='+encodeURIComponent(detail);
    const exit=document.createElement('button');
    exit.textContent=({es:'Volver al juego',en:'Back to game',fr:'Retour au jeu'})[document.getElementById('language').value];
    exit.onclick=()=>modal.close();
    modal.append(exit,frame);
    document.body.append(modal);
    modelDialog=modal;
    keys.clear();
    sound.context?.suspend();
    modal.onclose=()=>{
      modal.remove();
      modelDialog=null;
      if(!document.hidden && !sound.muted)sound.context?.resume();
    };
    modal.showModal();
  });
  addEventListener('message',e=>{
    if(modelDialog && e.origin===location.origin && e.source===modelDialog.querySelector('iframe').contentWindow && e.data==='return-city')modelDialog.close();
  });
  let offline=false, mapTime=0;
  function frame(now,manualStep) {
    if(offline && manualStep===undefined)return;
    const elapsed = manualStep ?? Math.max(0, (now - last) / 1000);
    last = now;
    const browsing=!!modelDialog || stories.visible || yesterday.visible || cinematic.visible || tourist.visible || challenges.visible;
    const modal=browsing || welcome.visible || visits.paused || nav.open || explorer.paused || document.hidden;
    if(modal && routes.narrating)routes.pauseNarration();
    ambient.pause(modal);
    guide.pause(routes.narrating || modal || cinematic.active || explorer.photo || museumView);
    sound.setNarrating(narrating());
    if (browsing) {
      keys.clear();
      requestAnimationFrame(frame);
      return;
    }
    if (visits.paused) {
      // Los interiores tienen su propia escena: ni sombras de calle ni farolas.
      const { w } = finish.area, { y } = finish.mood;
      finish.area.w = finish.mood.y = 0;
      if (!document.hidden) visits.render(Math.min(elapsed,0.08));
      finish.area.w = w;
      finish.mood.y = y;
      requestAnimationFrame(frame);
      return;
    }
    if (welcome.visible || document.hidden) {
      if (!document.hidden) welcome.poll();
      requestAnimationFrame(frame);
      return;
    }
    if (nav.open || explorer.paused) {
      if (nav.open) pad.read();
      sound.update(car.air ? 'dron' : vehicle, 0, 0, car.spec.top);
      sound.setSkid(0);
      radio.update(radioOn(),narrating());
      requestAnimationFrame(frame);
      return;
    }
    // No redibujar el mismo vuelo en pausa a la frecuencia del monitor.
    if(cinematic.active && cinematic.paused && !districts.hasPending){
      if(now-pausedFlightAt<250){ requestAnimationFrame(frame); return; }
      pausedFlightAt=now;
    } else pausedFlightAt=-Infinity;
    performancePanel.begin();
    const visualDt = Math.min(0.25, elapsed);
    if (cinematic.active) {
      // Mantener la ciudad en movimiento sin pilotar el vehículo del jugador.
      const dt=cinematic.paused?0:Math.min(.08,visualDt);
      daylight.update(dt);
      sea.update(dt);
      harbour.update(dt);
      portPlaza.userData.update(dt);
      trains.userData.update(dt);
      terminal.userData.update(dt);
      observer.x=camera.position.x;
      observer.z=camera.position.z;
      if(dt){
        traffic.setHour(daylight.hour);
        traffic.update(dt,observer,walkers);
        streetlife.update(dt,observer,daylight.hour);
        cityLife.update(dt,observer,daylight.hour);
        life.update(dt,observer,daylight.hour);
        people.update(dt,observer,streetVehicles,daylight.hour);
      }
      cinematic.update(dt);
      updateNight(dt);
      visual.update(dt,observer);
    } else if (explorer.photo) {
      explorer.flyCamera(visualDt);
      districts.update(camera.position, 620);
    } else {
      const steps = Math.max(1, Math.ceil(visualDt / 0.04));
      for (let i = 0; i < steps; i++) update(visualDt / steps);
      updateNight(visualDt);
      if(restoreRoute){ restoreRoute=false; routes.resume(); }
      if(routes.active){
        if(routes.travelling && !nav.destination?.customRoute) routes.cancel();
        else routes.update();
      }
      const mode=explorer.walking?'a-pie':vehicle;
      if(mode!==tripMode){tripMode=mode;tripDistance=tripTime=0;}
      tripDistance+=Math.abs(car.speed)*visualDt;
      tripTime+=visualDt;
      if(tripTime>=.6){trackDistance(mode,tripDistance);tripDistance=tripTime=0;}
      discoveryTime+=visualDt;
      if(discoveryTime>=.12){
        discoveryTime=0;
        if(!car.air && !car.spec.water) discoveries.mark(car.x,car.z);
      }
      challenges.update();
      trials.update(visualDt);
      visual.update(visualDt, car);
    }
    if (frames++ % 6 === 0 && !cinematic.active) drawHud();
    updateDistricts();
    city.userData.blocks.update(camera.position, camera.far, 1, Infinity, 0, car.speed);
    city.userData.ground.update(camera.position, camera.far, Infinity, camera.far <= 800 ? 3 : 6, 450, car.speed);
    if (!cinematic.active && now>=mapTime){
      drawMinimap();
      mapTime=now+1000/30;
    }
    if(explorer.photo) contacts(camera.position,car,model,visual.climate.wet,daylight.state.day);
    visual.updateShadows(visualDt, explorer.photo || cinematic.paused && cinematic.active);
    performancePanel.beforeDraw();
    fitNearPlane();
    visual.render();
    modelStreaming.update(camera);
    performancePanel.end();
    if(!offline)requestAnimationFrame(frame);
  }
  await paintStage(96, 'Dibujando el primer fotograma…');
  update(0);
  updateNight(0);
  drawHud();
  drawMinimap();
  visual.updateShadows(0);
  renderer.render(scene, camera);
  await paintStage(100, 'Listo');
  status.remove();
  welcome.open();
  setupPortal({guide,visits,cinematic,archive:id=>yesterday.open(id),
    drive(id){ enterExperience(true); choose(id); },
    go(place){ routes.cancel(); enterExperience(true); explorer.visitBeacon(place); }
  });
  last = performance.now();
  requestAnimationFrame(frame);

  // Para pruebas desde la consola.
  // Plano cercano según la altura de la cámara: a pie o al volante 0,5 m; en vuelo (dron, Tesla, modo foto)
  // sube hasta 3 m. Con el plano cercano fijo en 0,5 la precisión de profundidad a cientos de metros era de
  // decímetros y las caras próximas (contenedores, fachadas) parpadeaban vistas desde el aire.
  function fitNearPlane() {
    const { x, y, z } = camera.position;
    const near = Math.min(3, Math.max(0.5, (y - world.heightAt(x, z)) * 0.02));
    if (Math.abs(near - camera.near) > 0.05) { camera.near = near; camera.updateProjectionMatrix(); }
  }
  window.__debug = { updateDistricts, detailStream, geo, world, car, traffic, people, tours, auto, guide, nav, ambient, keys, sound, daylight, sea, renderer, scene, camera, explorer, visual, update, updateNight, render: () => { drawHud(); drawMinimap(); visual.updateShadows(0); visual.render(); }, frames: () => frames };
  // El exportador usa una pestaña independiente y un reloj de paso fijo.
  window.__debug.film={
    async start(project){
      await lightReady;
      cinematic.open();
      const duration=await cinematic.startStudio(project);
      offline=true;
      visual.setQuality('max');
      renderer.setPixelRatio(1);
      renderer.setSize(innerWidth,innerHeight);
      frame(performance.now(),0);
      return duration;
    },
    step(dt){
      if(!offline)throw Error('Abre primero un proyecto');
      frame(performance.now(),dt);
      return geo.pending.size+detailStream.queue.size+city.userData.blocks.pending+city.userData.ground.pending+Number(districts.hasPending)+Number(modelStreaming.pending);
    }
  };
  Object.assign(window.__debug,{malls,furniture,trials,cinematic,tourist,challenges,stories,routes,yesterday,discoveries,life,cityLife, streetlife, harbour, heritage, city, visits, visibility, performancePanel});
}

start().catch((error) => {
  console.error(error);
  status.setAttribute?.('role', 'alert');
  status.textContent = error.message;
});
