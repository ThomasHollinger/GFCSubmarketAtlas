const CARTO_BASEMAP_API_KEY = 'cb1_2q0x_1_7d06ed9fa43813551f76228a';
const GOOGLE_MAPS_BROWSER_API_KEY = 'AIzaSyCjtzdetfm7NsoTI2bw7c0xNxovEDKPtQQ';

const state = {
  map: null,
  submarketLayer: null,
  submarketNumberLayer: null,
  schoolLayer: null,
  poiLayer: null,
  poiMarkerIndex: new Map(),
  lifestyleLayer: null,
  lifestyleMarkerIndex: new Map(),
  lifestyleFilters: { Golf: true, Tennis: true, Pickleball: true, Fitness: true, Center: true, Other: true },
  lifestyle: [],
  lifestyleLoaded: false,
  lifestyleLoadPromise: null,
  retailFilters: { Restaurant: true, Grocery: true, Retail: true, Convenience: true, NationalBrandsOnly: false },
  retailSearchQuery: '',
  builderFilters: { SingleFamily: true, Townhomes: false, Active: true, Future: true, BuiltOut: false, SelectedCommunities: false, BuilderNames: {}, TierNames: {} },
  builderTierConfig: {
    Tier0: { key: 'Tier0', label: 'Tier 0', min: 0, max: 220000 },
    Tier1: { key: 'Tier1', label: 'Tier 1', min: 220001, max: 270000 },
    Tier2: { key: 'Tier2', label: 'Tier 2', min: 270001, max: 336000 },
    Tier3: { key: 'Tier3', label: 'Tier 3', min: 336001, max: 450000 },
    Tier4Plus: { key: 'Tier4Plus', label: 'Tier 4+', min: 450001, max: null }
  },
  builderLayer: null,
  builderMarkerIndex: new Map(),
  builderSelectedCommunities: new Set(),
  builderLabelsVisible: false,
  newDeals: [],
  newDealsLayer: null,
  newDealsAddMode: false,
  newDealsAddCategory: null,
  newDealsAddCategoryChooserOpen: false,
  newDealsFirebaseReady: false,
  newDealsUser: null,
  newDealsUnsubscribe: null,
  newDealsCloudLoaded: false,
  newDealsListExpanded: false,
  newDealFilters: { newDeal: false, coldLead: false, deadDeal: false, greenfolderedDeal: false },
  selectedNewDealIds: new Set(),
  healthcareLayer: null,
  addressLayer: null,
  addressesEnabled: false,
  addressCache: new Map(),
  addressTileCache: new Map(),
  addressArchivePromise: null,
  addressArchiveRelease: '',
  addressRefreshTimer: null,
  addressRequestId: 0,
  addressLastQueryKey: '',
  parcelLayer: null,
  parcelDimensionLayer: null,
  parcelDimensionsEnabled: true,
  parcelOverviewLayer: null,
  parcelOverviewSourceKey: '',
  parcelOverviewClickController: null,
  parcelCityCache: new Map(),
  parcelsEnabled: false,
  parcelReturnTheme: '',
  parcelCache: new Map(),
  parcelPersistentCachePromise: null,
  parcelRefreshTimer: null,
  parcelRequestId: 0,
  parcelLastQueryKey: '',
  parcelPendingQueryKey: '',
  parcelAbortController: null,
  parcelSelectedLayer: null,
  selected: null,
  features: [],
  schools: [],
  schoolsLoaded: false,
  schoolFilters: {
    types: { Elementary: true, Middle: true, High: true, Other: true },
    ratings: { '0': true, '1': true, '2': true, '3': true, '4': true, '5': true, '6': true, '7': true, '8': true, '9': true, '10': true, 'Not Rated': true }
  },
  pois: [],
  poisLoaded: false,
  poisLoadPromise: null,
  healthcare: [],
  healthcareLoaded: false,
  healthcareSummary: null,
  returnTheme: 'hub',
  builders: [],
  buildersLoaded: false,
  buildersLoadPromise: null,
  builderSummary: null,
  builderExportKml: null,
  builderExportKmlCount: 0,
  demographics: null,
  demographicsLoaded: false,
  demographicsBlockGroups: [],
  demographicsBlockGroupsLoaded: false,
  acsMeanIncomeLoaded: false,
  acsMeanIncomeAttempted: false,
  acsMeanIncomeLoadPromise: null,
  basemaps: {},
  referenceOverlays: {},
  searchIndex: [],
  metadata: null,
  detailOpen: {},
  marketSnapshot: { active: false, radiusMiles: null, awaitingPoint: false, busy: false, pendingCenter: null, radiusLayer: null, radiusCircle: null, promptMarker: null },
  marketQuickview: { active: false, loaded: false, data: null, submarket: 'Central Mobile', radiusMiles: null, awaitingPoint: false, busy: false, pendingCenter: null, radiusLayer: null, radiusCircle: null, promptMarker: null },
  quickviewBlocks: [],
  quickviewBlocksLoaded: false,
  directions: {
    active: false,
    origin: null,
    originLabel: '',
    destination: null,
    destinationLabel: '',
    routeLayer: null,
    originMarker: null,
    destinationMarker: null,
    requestId: 0
  },
  streetView: {
    active: false,
    loading: false,
    googleMap: null,
    coverageLayer: null,
    service: null,
    panorama: null,
    clickListener: null,
    lastLeafletView: null,
    requestId: 0
  }
};

const hubOrder = ['Alabama Hub', 'Pensacola Hub', 'Panama City Hub', 'Growth Markets'];
const hubBaseColors = {
  'Alabama Hub': '#F4A261',
  'Pensacola Hub': '#4EA3D8',
  'Panama City Hub': '#8CCB6E',
  'Growth Markets': '#A7A7A7'
};

function normalizeSubmarketName(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const submarketNumberLookup = Object.freeze({
  [normalizeSubmarketName('South Mobile')]: 1,
  [normalizeSubmarketName('Central Mobile')]: 2,
  [normalizeSubmarketName('North Mobile')]: 3,
  [normalizeSubmarketName('North Mobile / Saraland')]: 3,
  [normalizeSubmarketName('North Baldwin')]: 4,
  [normalizeSubmarketName('Central Baldwin')]: 5,
  [normalizeSubmarketName('West Baldwin')]: 6,
  [normalizeSubmarketName('South Baldwin')]: 7,
  [normalizeSubmarketName('South Baldiwn')]: 7,
  [normalizeSubmarketName('Pensacola')]: 8,
  [normalizeSubmarketName('Cantonment')]: 9,
  [normalizeSubmarketName('Pace')]: 10,
  [normalizeSubmarketName('Milton')]: 11,
  [normalizeSubmarketName('Pensacola Beaches')]: 12,
  [normalizeSubmarketName('Fort Walton')]: 13,
  [normalizeSubmarketName('Crestview')]: 14,
  [normalizeSubmarketName('Laurel Hill')]: 15,
  [normalizeSubmarketName('Defuniak Springs')]: 16,
  [normalizeSubmarketName('DeFuniak Springs')]: 16,
  [normalizeSubmarketName('Freeport')]: 17,
  [normalizeSubmarketName('Walton and Bay Beaches')]: 18,
  [normalizeSubmarketName('Panama City')]: 19,
  [normalizeSubmarketName('Marianna')]: 20
});

function submarketNumberForFeature(feature) {
  const p = feature && feature.properties ? feature.properties : {};
  const candidates = [p.DisplayName, p.SubmarketName, p.SubmarketID];
  for (const candidate of candidates) {
    const key = normalizeSubmarketName(candidate);
    if (Object.prototype.hasOwnProperty.call(submarketNumberLookup, key)) {
      return submarketNumberLookup[key];
    }
  }
  return null;
}

function submarketNumberAnchorForFeature(feature, layer) {
  const p = feature && feature.properties ? feature.properties : {};
  const labelPoint = Array.isArray(p.LabelPoint) && p.LabelPoint.length === 2 ? p.LabelPoint : null;
  if (labelPoint) {
    return L.latLng(labelPoint[1], labelPoint[0]);
  }
  const centroidLon = Number(p.CentroidLon);
  const centroidLat = Number(p.CentroidLat);
  if (Number.isFinite(centroidLon) && Number.isFinite(centroidLat)) {
    return L.latLng(centroidLat, centroidLon);
  }
  try {
    const center = layer && layer.getBounds ? layer.getBounds().getCenter() : null;
    return center ? L.latLng(center.lat, center.lng) : null;
  } catch (err) {
    return null;
  }
}

const overlayThemes = new Set(['schools', 'retail', 'healthcare', 'builders', 'lifestyle']);

// Prefer NCES's current ArcGIS FeatureServer. Keep the legacy NCES-hosted
// MapServer as a fallback so the school layer survives a temporary outage on
// either host without changing any of SCOPE's local grading/rating logic.
const NCES_URLS = [
  'https://services1.arcgis.com/Ua5sjt3LWTPigjyD/ArcGIS/rest/services/Public_School_Locations_Current/FeatureServer/0/query',
  'https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/query'
];
const OVERPASS_URLS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const tierOneBrands = ['publix','walmart','walmart supercenter','aldi','costco',"sam's club",'sams club','bj wholesale','bjs wholesale',"bj\'s wholesale club",'target','winn-dixie','rouses','piggly wiggly','whole foods','the fresh market',"trader joe's",'chick-fil-a','starbucks','chipotle','panera','panera bread','texas roadhouse','cracker barrel','home depot','the home depot',"lowe's",'academy sports','academy sports + outdoors','bass pro shops',"kohl's",'tj maxx','marshalls','hobby lobby'];
const BUILDER_TIER_STORAGE_KEY = 'gcsa-builder-tier-state-v1';
const BUILDER_TIER_ORDER = ['Tier0', 'Tier1', 'Tier2', 'Tier3', 'Tier4Plus'];
const MARKET_SNAPSHOT_RADII = [1, 3, 5, 10];
const MARKET_QUICKVIEW_DEFAULT_SUBMARKET = 'Central Mobile';
const DIRECTIONS_ROUTER_URL = 'https://router.project-osrm.org/route/v1/driving';
const ACS_MEAN_INCOME_CACHE_KEY = 'gcsa-acs-mean-income-2017-2021-v1';
const ACS_MEAN_INCOME_CACHE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const ACS_MEAN_INCOME_SOURCE_URL = 'https://www2.census.gov/programs-surveys/acs/summary_file/2021/table-based-SF/data/5YRData/acsdt5y2021-b19025.dat';
const ADDRESS_MIN_ZOOM = 16;
const ADDRESS_QUERY_GRID_DEGREES = 0.01;
const ADDRESS_MAX_MARKERS = 1200;
const ADDRESS_TILE_ZOOM = 14;
const OVERTURE_STAC_URL = 'https://stac.overturemaps.org';
const OVERTURE_ADDRESS_RELEASE_FALLBACK = '2026-08-19.0';
const OVERTURE_ADDRESS_TILES_ROOT = 'https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles';
const PARCEL_MIN_ZOOM = 14;
const PARCEL_DETAIL_ZOOM = 17;
const PARCEL_MAX_FEATURES = 5000;
const PARCEL_DIMENSION_MAX_LABELS = 1800;
const PARCEL_CACHE_DB_NAME = 'scope-parcel-cache-v2';
const PARCEL_CACHE_STORE_NAME = 'views';
const PARCEL_CACHE_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
const BALDWIN_CITY_LIMITS_QUERY_URL = 'https://web6.kcsgis.com/kcsgis/rest/services/Baldwin/Baldwin_Public_ISV/MapServer/41/query';
const PARCEL_SOURCES = [
  {
    key: 'florida',
    label: 'Florida Department of Revenue',
    county: 'Florida',
    url: 'https://services9.arcgis.com/Gh9awoU677aKree0/arcgis/rest/services/Florida_Statewide_Cadastral/FeatureServer/0/query',
    outFields: 'OBJECTID,CO_NO,PARCEL_ID,PARCELNO,ALT_KEY,PHY_ADDR1,PHY_ADDR2,PHY_CITY,PHY_ZIPCD,LND_SQFOOT,PA_UC,DOR_UC,JV,AV_SD,AV_NSD,LND_VAL,ACT_YR_BLT,TOT_LVG_AR,OWN_NAME,OWN_ADDR1,OWN_ADDR2,OWN_CITY,OWN_STATE,OWN_ZIPCD,S_LEGAL,SALE_PRC1,SALE_YR1,SALE_MO1,OR_BOOK1,OR_PAGE1'
  },
  {
    key: 'baldwin',
    label: 'Baldwin County Revenue Commission',
    county: 'Baldwin County, AL',
    url: 'https://web6.kcsgis.com/kcsgis/rest/services/Baldwin/Baldwin_Public_ISV/MapServer/31/query',
    outFields: 'OBJECTID,PID,PIN,PPIN,PARCELID,Owner,MailAdd1,MailAdd2,MailAdd3,MailCity,MailState,MailZip1,SitusAddNumber,SitusAddName,Subdivision,TaxDist,CalcAcres,DeededAcres,TTV,TAV,PropertyClass,PropertySubClass,ImpDescrip,LegalDescription,TaxYearDue,TotalTaxDue,CImpValue,CLandValue,DeedBook,DeedPage,DeedRecorded,PreviousOwner,Neighborhood,ZoningCode,ZoningDesc'
  },
  {
    key: 'mobile',
    label: 'Mobile County Revenue Commission',
    county: 'Mobile County, AL',
    url: 'https://services8.arcgis.com/HND1NcQt6vgOGn1z/ArcGIS/rest/services/MCRC_Public_Parcels/FeatureServer/0/query',
    outFields: 'OBJECTID,Parcel_Number,Account_Number,ParcelNo,Name1,Name2,PropAddr1,PropAddr2,PropCity,PropState,PropZip,Acreage,Sqft,KeyNum'
  }
];

const schoolRatingRecords = [
{"County":"Escambia County","City":"Atmore","SchoolName":"A C Moore Primary School","SchoolType":"Elementary","Rating":null,"NCESID":"10135002667","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Lynn Haven","SchoolName":"A. Crawford Mosley High School","SchoolType":"High","Rating":6,"NCESID":"120009000067","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City Beach","SchoolName":"A. Gary Walsingham Academy","SchoolType":"Other","Rating":null,"NCESID":"120009008970","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"A. K. Suter Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"120051000811","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Acceleration Day And Evening Academy","SchoolType":"Other","Rating":null,"NCESID":"10019702432","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Acceleration Preparatory Academy","SchoolType":"Other","Rating":null,"NCESID":"10019702527","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Achieve Academy At Mcmillian","SchoolType":"Other","Rating":null,"NCESID":"120051004345","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Valparaiso","SchoolName":"Addie R. Lewis School","SchoolType":"Middle","Rating":7,"NCESID":"120138001353","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Adjudicated Youth Facility","SchoolType":"Other","Rating":null,"NCESID":"120138003881","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Chickasaw","SchoolName":"Alabama Destinations Career Academy","SchoolType":"Other","Rating":null,"NCESID":"10018802514","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Semmes","SchoolName":"Allentown Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"10237000572","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Irvington","SchoolName":"Alma Bryant High School","SchoolType":"High","Rating":5,"NCESID":"10237000989","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Calhoun County","City":"Altha","SchoolName":"Altha Public School","SchoolType":"High","Rating":5,"NCESID":"120021000293","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Amikids Maritime Academy","SchoolType":"Other","Rating":null,"NCESID":"120009008901","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Irvington","SchoolName":"Anna F Booth Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10237001559","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Annette P. Edwins Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120138001320","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Antioch Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"120138003209","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Franklin County","City":"Apalachicola","SchoolName":"Apalachicola Bay Charter School","SchoolType":"Middle","Rating":6,"NCESID":"120057003708","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Liberty County","City":"Bristol","SchoolName":"Apalachicola Forest Youth Academy","SchoolType":"Other","Rating":null,"NCESID":"120117004171","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Augusta Evans School","SchoolType":"Other","Rating":null,"NCESID":"10237001618","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Avalon Middle School","SchoolType":"Middle","Rating":7,"NCESID":"120165003664","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Bagdad Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120165001815","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Baker High School","SchoolType":"High","Rating":7,"NCESID":"10237000899","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Baker","SchoolName":"Baker School","SchoolType":"High","Rating":7,"NCESID":"120138001321","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Bay Minette","SchoolName":"Baldwin County High School","SchoolType":"High","Rating":8,"NCESID":"10027001810","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Daphne","SchoolName":"Baldwin County Virtual School","SchoolType":"Other","Rating":null,"NCESID":"10027002443","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Loxley","SchoolName":"Baldwin Preparatory Academy","SchoolType":"Other","Rating":null,"NCESID":"10027002701","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Barton Academy For Advanced World Studies","SchoolType":"Other","Rating":null,"NCESID":"10237002509","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Bay Haven Charter Academy","SchoolType":"Other","Rating":null,"NCESID":"120009003676","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Bay Haven Charter Middle School","SchoolType":"Middle","Rating":10,"NCESID":"120009005429","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Bay High School","SchoolType":"High","Rating":4,"NCESID":"120009000039","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Bay Minette","SchoolName":"Bay Minette Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10027001708","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Bay Minette","SchoolName":"Bay Minette Middle School","SchoolType":"Middle","Rating":8,"NCESID":"10027001859","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Bay Regional Juvenile Detention Center","SchoolType":"Other","Rating":null,"NCESID":"120009003289","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Santa Rosa","SchoolName":"Bay School","SchoolType":"Other","Rating":null,"NCESID":"120198008863","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Bay Virtual Franchise","SchoolType":"Other","Rating":null,"NCESID":"120009007830","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Bay Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120009007771","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Bay Virtual Instruction Program (District Provided)","SchoolType":"Other","Rating":null,"NCESID":"120009008742","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Daphne","SchoolName":"Belforest Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"10027002492","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Bellview Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"120051000776","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Bellview Middle School","SchoolType":"Middle","Rating":2,"NCESID":"120051000777","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Ben C Rain High School","SchoolType":"High","Rating":2,"NCESID":"10237000898","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Bennett C Russell Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120165005376","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Bernice J Causey Middle School","SchoolType":"Middle","Rating":9,"NCESID":"10237001435","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Berryhill Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120165001814","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Holmes County","City":"Bonifay","SchoolName":"Bethlehem High School","SchoolType":"High","Rating":4,"NCESID":"120090001047","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Beulah Academy Of Science","SchoolType":"Other","Rating":null,"NCESID":"120051003366","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Beulah Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"120051002164","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Beulah Middle School","SchoolType":"Middle","Rating":5,"NCESID":"120051008511","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Calhoun County","City":"Blountstown","SchoolName":"Blountstown Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120021000294","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Calhoun County","City":"Blountstown","SchoolName":"Blountstown High School","SchoolType":"High","Rating":6,"NCESID":"120021000290","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Blue Angels Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120051004346","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Niceville","SchoolName":"Bluewater Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"120138002774","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Bob Sikes Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120138001322","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Holmes County","City":"Bonifay","SchoolName":"Bonifay K-8 School","SchoolType":"Middle","Rating":5,"NCESID":"120090008604","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Booker T Washington Middle School","SchoolType":"Middle","Rating":2,"NCESID":"10237000901","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Century","SchoolName":"Bratt Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120051000780","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City Beach","SchoolName":"Breakfast Point Academy","SchoolType":"Other","Rating":null,"NCESID":"120009007518","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Grand Bay","SchoolName":"Breitling Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10237002083","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Brentwood Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"120051000781","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Brewton","SchoolName":"Brewton Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"10045000214","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Brewton","SchoolName":"Brewton Middle School","SchoolType":"Middle","Rating":10,"NCESID":"10045000215","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Brown Barge Middle School","SchoolType":"Middle","Rating":9,"NCESID":"120051000824","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Burns Middle School","SchoolType":"Middle","Rating":2,"NCESID":"10237000990","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Century","SchoolName":"Byrneville Elementary School Inc.","SchoolType":"Elementary","Rating":4,"NCESID":"120051003847","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"C. A. Weis Elementary School","SchoolType":"Elementary","Rating":2,"NCESID":"120051002819","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Niceville","SchoolName":"C. W. Ruckel Middle School","SchoolType":"Middle","Rating":9,"NCESID":"120138001327","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mount Vernon","SchoolName":"Calcedeaver Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10237000904","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Calhoun County","City":"Blountstown","SchoolName":"Calhoun Virtual Franchise","SchoolType":"Other","Rating":null,"NCESID":"120021008042","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Calhoun County","City":"Blountstown","SchoolName":"Calhoun Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120021007757","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Callaway Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120009000042","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Calloway Smith Middle School","SchoolType":"Middle","Rating":4,"NCESID":"10237000992","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Capstone Academy","SchoolType":"Other","Rating":null,"NCESID":"120051004173","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Calhoun County","City":"Clarksville","SchoolName":"Carr Elementary & Middle School","SchoolType":"Middle","Rating":8,"NCESID":"120021000292","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Cedar Grove Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120009000041","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Marianna","SchoolName":"Center For The Advancement Of Children'S Learning","SchoolType":"Other","Rating":null,"NCESID":"120096010864","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Robertsdale","SchoolName":"Central Baldwin Middle School","SchoolType":"Middle","Rating":8,"NCESID":"10027000162","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Central High School","SchoolType":"High","Rating":2,"NCESID":"120009008471","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Central School","SchoolType":"High","Rating":3,"NCESID":"120165001813","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Robertsdale","SchoolName":"Cf Taylor Alternative School","SchoolType":"Other","Rating":null,"NCESID":"10027002180","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Prichard","SchoolName":"Cf Vigor High School","SchoolType":"High","Rating":1,"NCESID":"10237000964","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Chastang Fournier Middle School","SchoolType":"Middle","Rating":2,"NCESID":"10237000963","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gadsden County","City":"Chattahoochee","SchoolName":"Chattahoochee Elementary School","SchoolType":"Elementary","Rating":2,"NCESID":"120060000855","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Chautauqua Charter School","SchoolType":"Other","Rating":null,"NCESID":"120009005431","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Chickasaw","SchoolName":"Chickasaw City Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10018802193","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Chickasaw","SchoolName":"Chickasaw City High School","SchoolType":"High","Rating":1,"NCESID":"10018802194","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Chickasaw","SchoolName":"Chickasaw Intermediate School","SchoolType":"Middle","Rating":null,"NCESID":"10018802709","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Chickasaw","SchoolName":"Chickasaw Middle School","SchoolType":"Middle","Rating":2,"NCESID":"10018802428","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Washington County","City":"Chipley","SchoolName":"Chipley High School","SchoolType":"High","Rating":4,"NCESID":"120201002027","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Choctawhatchee Senior High School","SchoolType":"High","Rating":4,"NCESID":"120138001347","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Jay","SchoolName":"Chumuckla Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120165001816","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Citronelle","SchoolName":"Citronelle Center For Advanced Technology","SchoolType":"Other","Rating":null,"NCESID":"10237002477","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Citronelle","SchoolName":"Citronelle High School","SchoolType":"High","Rating":4,"NCESID":"10237000906","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Cl Scarborough Model Middle School","SchoolType":"Middle","Rating":7,"NCESID":"10237000954","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Clark Shaw Magnet School","SchoolType":"Middle","Rating":10,"NCESID":"10237000931","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Shalimar","SchoolName":"Clifford Meigs Middle School","SchoolType":"Middle","Rating":7,"NCESID":"120138001324","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Coastal Connections Academy","SchoolType":"Other","Rating":null,"NCESID":"120165008959","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Niceville","SchoolName":"Collegiate High School At Northwest Florida State College","SchoolType":"High","Rating":9,"NCESID":"120138004392","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Eight Mile","SchoolName":"Collins Rhodes Elementary School","SchoolType":"Elementary","Rating":2,"NCESID":"10237000919","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Continuous Learning Center","SchoolType":"Other","Rating":null,"NCESID":"10237001686","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Miramar","SchoolName":"Contracted Residential Services","SchoolType":"Other","Rating":null,"NCESID":"120138008737","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Grand Bay","SchoolName":"Cora Castlen Elementary","SchoolType":"Elementary","Rating":9,"NCESID":"10237000924","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Cordova Park Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"120051000790","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Cottondale","SchoolName":"Cottondale Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120096001076","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Cottondale","SchoolName":"Cottondale High School","SchoolType":"High","Rating":6,"NCESID":"120096001075","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Houston County","City":"Cottonwood","SchoolName":"Cottonwood Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"10177002508","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Houston County","City":"Cottonwood","SchoolName":"Cottonwood High School","SchoolType":"High","Rating":6,"NCESID":"10177000612","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"County Administrative Annex","SchoolType":"Other","Rating":null,"NCESID":"120051002602","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Covenant Academy Of Mobile","SchoolType":"Other","Rating":null,"NCESID":"10358302559","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Crestview High School","SchoolType":"High","Rating":5,"NCESID":"120138001348","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Crestview Youth Academy","SchoolType":"Other","Rating":null,"NCESID":"120138003446","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Crestview Youth Academy (Non Secure)","SchoolType":"Other","Rating":null,"NCESID":"120138008864","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Daphne","SchoolName":"Daphne East Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"10027002072","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Daphne","SchoolName":"Daphne Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10027001709","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Daphne","SchoolName":"Daphne High School","SchoolType":"High","Rating":10,"NCESID":"10027001759","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Daphne","SchoolName":"Daphne Middle School","SchoolType":"Middle","Rating":6,"NCESID":"10027000013","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Dauphin Island","SchoolName":"Dauphin Island Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237000911","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Davidson Middle School","SchoolType":"Middle","Rating":8,"NCESID":"120138003210","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Dawes Intermediate School","SchoolType":"Middle","Rating":9,"NCESID":"10237002168","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Deane Bozeman School","SchoolType":"High","Rating":6,"NCESID":"120009004304","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Deer Point Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120009007649","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Bay Minette","SchoolName":"Delta Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10027001783","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Denton Magnet School Of Technology","SchoolType":"Other","Rating":null,"NCESID":"10237000897","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Destin","SchoolName":"Destin Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"120138001328","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Destin","SchoolName":"Destin High School","SchoolType":"High","Rating":4,"NCESID":"120138008938","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Destin","SchoolName":"Destin Middle School","SchoolType":"Middle","Rating":9,"NCESID":"120138003211","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Marianna","SchoolName":"Dist Wide Gifted Program","SchoolType":"Other","Rating":null,"NCESID":"120096007913","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Dist Wide Homebound Program","SchoolType":"Other","Rating":null,"NCESID":"120096001080","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Irvington","SchoolName":"Dixon Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"10237000914","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Dr Robert W Gilliard Elementary","SchoolType":"Elementary","Rating":8,"NCESID":"10237001595","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Dunbar Creative Performing Arts","SchoolType":"Other","Rating":null,"NCESID":"10237000916","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Santa Rosa Beach","SchoolName":"Dune Lakes Elementary School","SchoolType":"Elementary","Rating":null,"NCESID":"120198004144","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Gulf Breeze","SchoolName":"East Bay K-8 School","SchoolType":"Middle","Rating":7,"NCESID":"120165008721","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"East Milton Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120165001817","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Eglin Afb","SchoolName":"Eglin Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120138001330","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Eichold Mertz School Of Math And Science","SchoolType":"Other","Rating":null,"NCESID":"10237002208","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Elberta","SchoolName":"Elberta Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10027000625","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Elberta","SchoolName":"Elberta High School","SchoolType":"High","Rating":8,"NCESID":"10027000057","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Elberta","SchoolName":"Elberta Middle School","SchoolType":"Middle","Rating":9,"NCESID":"10027002490","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Elizabeth Fonde Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237000920","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Elliott Point Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120138001343","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Robertsdale","SchoolName":"Elsanor School","SchoolType":"Elementary","Rating":9,"NCESID":"10027000058","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Elsie Collier Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10237001436","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Emerald Coast Career Institute N","SchoolType":"Other","Rating":null,"NCESID":"120138005628","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Santa Rosa Beach","SchoolName":"Emerald Coast Middle School","SchoolType":"Middle","Rating":8,"NCESID":"120198004175","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Emerald Coast Technical College","SchoolType":"Other","Rating":null,"NCESID":"120198002644","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Ensley Elementary School","SchoolType":"Elementary","Rating":2,"NCESID":"120051000793","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Er Dickson Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"10237000913","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Walnut Hill","SchoolName":"Ernest Ward Middle School","SchoolType":"Middle","Rating":5,"NCESID":"120051000813","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Erwin Craighead Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237001775","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Escambia Boys' Base","SchoolType":"Other","Rating":null,"NCESID":"120051002601","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Brewton","SchoolName":"Escambia Brewton Career Technical Center","SchoolType":"Other","Rating":null,"NCESID":"10135000841","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Escambia County Acceleration Academy","SchoolType":"Other","Rating":null,"NCESID":"120051009008","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Flomaton","SchoolName":"Escambia County Alternative School","SchoolType":"Other","Rating":null,"NCESID":"10135000840","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Atmore","SchoolName":"Escambia County High School","SchoolType":"High","Rating":1,"NCESID":"10135000484","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Atmore","SchoolName":"Escambia County Middle School","SchoolType":"Middle","Rating":7,"NCESID":"10135000485","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Escambia High School","SchoolType":"High","Rating":3,"NCESID":"120051000794","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Escambia Juvenile Detention","SchoolType":"Other","Rating":null,"NCESID":"120051002304","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Escambia Sch. Dist. Jail Prog.","SchoolType":"Other","Rating":null,"NCESID":"120051003704","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Escambia Virtual Academy Franchise","SchoolType":"Other","Rating":null,"NCESID":"120051007672","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Escambia Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120051007541","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Escambia Virtual Instructional Program (District Provided)","SchoolType":"Other","Rating":null,"NCESID":"120051008310","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Escambia Westgate Center","SchoolType":"Other","Rating":null,"NCESID":"120051002431","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Ese Development Center","SchoolType":"Other","Rating":null,"NCESID":"120165003666","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Evening Educational Options","SchoolType":"Other","Rating":null,"NCESID":"10237002177","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Exceptional Student Education","SchoolType":"Other","Rating":null,"NCESID":"120009002034","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Fairhope","SchoolName":"Fairhope East Elementary","SchoolType":"Elementary","Rating":10,"NCESID":"10027001710","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Fairhope","SchoolName":"Fairhope High School","SchoolType":"High","Rating":9,"NCESID":"10027000100","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Fairhope","SchoolName":"Fairhope Middle School","SchoolType":"Middle","Rating":10,"NCESID":"10027000059","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Fairhope","SchoolName":"Fairhope West Elementary","SchoolType":"Elementary","Rating":10,"NCESID":"10027001711","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Ferry Pass Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"120051000795","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Ferry Pass Middle School","SchoolType":"Middle","Rating":4,"NCESID":"120051000796","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Flomaton","SchoolName":"Flomaton Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"10135001504","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Flomaton","SchoolName":"Flomaton High School","SchoolType":"High","Rating":6,"NCESID":"10135000487","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Covington County","City":"Florala","SchoolName":"Florala High School","SchoolType":"High","Rating":3,"NCESID":"10093000360","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Foley","SchoolName":"Florence B Mathis Elementary","SchoolType":"Elementary","Rating":3,"NCESID":"10027001713","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Florence Howard Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237001030","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Floretta P Carson Visual And Performing Arts Academy","SchoolType":"Other","Rating":null,"NCESID":"10358602690","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Mary Esther","SchoolName":"Florosa Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"120138001350","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Foley","SchoolName":"Foley Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10027001712","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Foley","SchoolName":"Foley High School","SchoolType":"High","Rating":7,"NCESID":"10027001784","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Foley","SchoolName":"Foley Middle School","SchoolType":"Middle","Rating":4,"NCESID":"10027000060","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Forest Hill Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237000922","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Fort Walton Beach High School","SchoolType":"High","Rating":5,"NCESID":"120138001351","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Franklin County","City":"Eastpoint","SchoolName":"Franklin County Learning Center","SchoolType":"Other","Rating":null,"NCESID":"120057000846","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Franklin County","City":"Eastpoint","SchoolName":"Franklin County School","SchoolType":"High","Rating":2,"NCESID":"120057000845","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Franklin County","City":"Eastpoint","SchoolName":"Franklin Virtual Franchise-Paec Flvs","SchoolType":"Other","Rating":null,"NCESID":"120057008815","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Franklin County","City":"Eastpoint","SchoolName":"Franklin Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120057007934","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Franklin County","City":"East Point","SchoolName":"Franklin Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120057008923","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Freeport","SchoolName":"Freeport Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120198002541","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Freeport","SchoolName":"Freeport Learning Center","SchoolType":"Other","Rating":null,"NCESID":"120198010896","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Freeport","SchoolName":"Freeport Middle School","SchoolType":"Middle","Rating":7,"NCESID":"120198003524","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Freeport","SchoolName":"Freeport Senior High School","SchoolType":"High","Rating":8,"NCESID":"120198002022","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gadsden County","City":"Quincy","SchoolName":"Gadsden Elementary Magnet School","SchoolType":"Elementary","Rating":7,"NCESID":"120060000853","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Hartford","SchoolName":"Geneva County Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10166001791","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Hartford","SchoolName":"Geneva County High School","SchoolType":"High","Rating":6,"NCESID":"10166000570","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Hartford","SchoolName":"Geneva County Middle School","SchoolType":"Middle","Rating":10,"NCESID":"10166001792","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Geneva","SchoolName":"Geneva High School","SchoolType":"High","Rating":6,"NCESID":"10164000567","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Geneva","SchoolName":"Geneva Middle School","SchoolType":"Middle","Rating":10,"NCESID":"10164001788","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Geneva","SchoolName":"Geneva Regional Career Technical Center","SchoolType":"Other","Rating":null,"NCESID":"10166002418","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Irvington","SchoolName":"George H Bryant Vocational Agricultural Center","SchoolType":"Other","Rating":null,"NCESID":"10237001086","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"George Hall Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10237001556","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"George Stone Technical College","SchoolType":"Other","Rating":null,"NCESID":"120051000836","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Global Learning Academy","SchoolType":"Other","Rating":null,"NCESID":"120051007989","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Goodwill Easter Seal Center Special Child","SchoolType":"Other","Rating":null,"NCESID":"10237001597","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Graceville","SchoolName":"Graceville School","SchoolType":"High","Rating":3,"NCESID":"120096001078","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Holmes County","City":"Bonifay","SchoolName":"Graduation Assistance Program","SchoolType":"Other","Rating":null,"NCESID":"120090007853","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Grand Bay","SchoolName":"Grand Bay Middle School","SchoolType":"Middle","Rating":5,"NCESID":"10237000938","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Grand Ridge","SchoolName":"Grand Ridge School","SchoolType":"Middle","Rating":5,"NCESID":"120096001072","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Prichard","SchoolName":"Grant Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10237001028","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gadsden County","City":"Quincy","SchoolName":"Greensboro Elementary School","SchoolType":"Elementary","Rating":2,"NCESID":"120060000854","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gulf County","City":"Port St Joe","SchoolName":"Gulf Apex","SchoolType":"Other","Rating":null,"NCESID":"120069008924","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Gulf Breeze","SchoolName":"Gulf Breeze Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"120165001819","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Gulf Breeze","SchoolName":"Gulf Breeze High School","SchoolType":"High","Rating":7,"NCESID":"120165001821","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Gulf Breeze","SchoolName":"Gulf Breeze Middle School","SchoolType":"Middle","Rating":8,"NCESID":"120165001820","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Gulf Shores","SchoolName":"Gulf Shores Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"10020202469","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Gulf Shores","SchoolName":"Gulf Shores High School","SchoolType":"High","Rating":8,"NCESID":"10020202473","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Gulf Shores","SchoolName":"Gulf Shores Middle School","SchoolType":"Middle","Rating":10,"NCESID":"10020202471","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gulf County","City":"Port St Joe","SchoolName":"Gulf Virtual Franchise","SchoolType":"Other","Rating":null,"NCESID":"120069007970","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Hellen Caro Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"120051002746","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"High Road","SchoolType":"High","Rating":1,"NCESID":"120165008958","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Hiland Park Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"120009000047","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Hl Sonny Callahan School For The Deaf And Blind","SchoolType":"Other","Rating":null,"NCESID":"10237001689","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Hobbs Middle School","SchoolType":"Middle","Rating":5,"NCESID":"120165001832","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Navarre","SchoolName":"Holley-Navarre Intermediate","SchoolType":"Other","Rating":null,"NCESID":"120165001834","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Navarre","SchoolName":"Holley-Navarre Middle School","SchoolType":"Middle","Rating":7,"NCESID":"120165002670","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Navarre","SchoolName":"Holley-Navarre Primary","SchoolType":"Elementary","Rating":null,"NCESID":"120165005375","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Hollingers Island Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10237000927","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Holloway Elementary","SchoolType":"Elementary","Rating":5,"NCESID":"10237001617","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Holmes County","City":"Bonifay","SchoolName":"Holmes County High School","SchoolType":"High","Rating":3,"NCESID":"120090001044","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Holmes County","City":"Bonifay","SchoolName":"Holmes Virtual-District Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120090008313","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Holmes County","City":"Bonifay","SchoolName":"Holmes Virtual-Franchise Flvs","SchoolType":"Other","Rating":null,"NCESID":"120090008039","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Holmes County","City":"Bonifay","SchoolName":"Holmes Virtual-Vendor Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120090007694","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Hope Horizon At Judy Andrews Center","SchoolType":"Other","Rating":null,"NCESID":"120051002306","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Hope School","SchoolType":"Other","Rating":null,"NCESID":"120096001073","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Liberty County","City":"Hosford","SchoolName":"Hosford Elementary Junior High School","SchoolType":"High","Rating":5,"NCESID":"120117001207","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Hospital & Homebound","SchoolType":"Other","Rating":null,"NCESID":"120051002305","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Hospital Homebound","SchoolType":"Other","Rating":null,"NCESID":"120165008716","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Hutchens Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"10237001414","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City Beach","SchoolName":"Hutchison Beach Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"120009000040","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Eight Mile","SchoolName":"Indian Springs Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10237000928","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Wilmer","SchoolName":"J E Turner Elementary","SchoolType":"Elementary","Rating":8,"NCESID":"10237001516","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Fairhope","SchoolName":"J Larry Newton School","SchoolType":"Elementary","Rating":9,"NCESID":"10027000660","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"J. H. Workman Middle School","SchoolType":"Middle","Rating":4,"NCESID":"120051000819","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Cantonment","SchoolName":"J. M. Tate Senior High School","SchoolType":"High","Rating":5,"NCESID":"120051000812","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City Beach","SchoolName":"J.R. Arnold High School","SchoolType":"High","Rating":4,"NCESID":"120009004305","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Jackie Harris Preparatory Academy","SchoolType":"Other","Rating":null,"NCESID":"120051003705","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Jackson Alternative School","SchoolType":"Other","Rating":null,"NCESID":"120096007169","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Jackson County Early Childhood Center","SchoolType":"Other","Rating":null,"NCESID":"120096003192","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Jackson County Home/Night Instruction","SchoolType":"Other","Rating":null,"NCESID":"120096010863","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Jackson County Jail Instruction","SchoolType":"Other","Rating":null,"NCESID":"120096010862","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Jackson County Teen Parenting Program","SchoolType":"Other","Rating":null,"NCESID":"120096010865","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Jackson Virtual Franchise","SchoolType":"Other","Rating":null,"NCESID":"120096008478","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Jackson Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120096007662","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Jackson Virtual School","SchoolType":"Other","Rating":null,"NCESID":"120096009017","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Niceville","SchoolName":"James E Plew Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"120138001346","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Jay","SchoolName":"Jay Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"120165001824","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Jay","SchoolName":"Jay High School","SchoolType":"High","Rating":4,"NCESID":"120165001823","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Marianna","SchoolName":"Jcsb Tapp Contract Site","SchoolType":"Other","Rating":null,"NCESID":"120096008675","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Cantonment","SchoolName":"Jim Allen Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"120051000774","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Jim C. Bailey Middle School","SchoolType":"Middle","Rating":5,"NCESID":"120051002994","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Jinks Middle School","SchoolType":"Middle","Rating":2,"NCESID":"120009000048","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"John L Leflore Magnet School","SchoolType":"High","Rating":2,"NCESID":"10237000962","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"John Will Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237000930","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Just 4 Development Laboratory","SchoolType":"Other","Rating":null,"NCESID":"10237001799","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Washington County","City":"Chipley","SchoolName":"Kate M. Smith Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120201002028","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Kate Shepard Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237000956","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Theodore","SchoolName":"Katherine H Hankins Middle School","SchoolType":"Middle","Rating":5,"NCESID":"10237000961","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Kenwood Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"120138001349","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Cantonment","SchoolName":"Kingsfield Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"120051008560","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"L. D. Mcarthur Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120051000840","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Laurel Hill","SchoolName":"Laurel Hill School","SchoolType":"High","Rating":4,"NCESID":"120138001332","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Learning Academy Of Santa Rosa","SchoolType":"Other","Rating":null,"NCESID":"120165003505","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Leinkauf Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237000932","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Liberty County","City":"Bristol","SchoolName":"Liberty County High School","SchoolType":"High","Rating":3,"NCESID":"120117001205","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Liberty County","City":"Bristol","SchoolName":"Liberty Early Learning Center","SchoolType":"Other","Rating":null,"NCESID":"120117003730","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Liberty County","City":"Bristol","SchoolName":"Liberty K12 Virtual","SchoolType":"Other","Rating":null,"NCESID":"120117008854","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Liberty County","City":"Bristol","SchoolName":"Liberty Virtual Franchise","SchoolType":"Other","Rating":null,"NCESID":"120117007958","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Liberty County","City":"Bristol","SchoolName":"Liberty Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120117007739","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Liberty County","City":"Bristol","SchoolName":"Liberty Wilderness Crossroads","SchoolType":"Other","Rating":null,"NCESID":"120117003423","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Lillie B Williamson High School","SchoolType":"High","Rating":1,"NCESID":"10237000969","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Lincoln Park Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"120051002063","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Liza Jackson Preparatory School","SchoolType":"Elementary","Rating":10,"NCESID":"120138003735","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Longleaf Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"120051000838","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Shalimar","SchoolName":"Longwood Elementary School","SchoolType":"Elementary","Rating":2,"NCESID":"120138001354","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Citronelle","SchoolName":"Lott Middle School","SchoolType":"Middle","Rating":4,"NCESID":"10237001438","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Loxley","SchoolName":"Loxley Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10027001714","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Lucille Moore Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120009000045","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Niceville","SchoolName":"Lula J. Edge Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"120138001329","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Lynn Haven","SchoolName":"Lynn Haven Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120009000049","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Inlet Beach","SchoolName":"Magnet Innovation Center","SchoolType":"Other","Rating":null,"NCESID":"120198010829","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Foley","SchoolName":"Magnolia School","SchoolType":"Elementary","Rating":8,"NCESID":"10027000648","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Malone","SchoolName":"Malone School","SchoolType":"High","Rating":6,"NCESID":"120096001069","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Margaret K. Lewis In Millville","SchoolType":"Other","Rating":null,"NCESID":"120009002037","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Marianna","SchoolName":"Marianna High School","SchoolType":"High","Rating":4,"NCESID":"120096001065","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Marianna","SchoolName":"Marianna K-8 School","SchoolType":"Middle","Rating":5,"NCESID":"120096008933","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Martin Luther King Middle School","SchoolType":"Middle","Rating":4,"NCESID":"120165001833","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Mary B Austin Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"10237000896","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Mary Esther","SchoolName":"Mary Esther Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120138001345","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Semmes","SchoolName":"Mary G Montgomery High School","SchoolType":"High","Rating":4,"NCESID":"10237000934","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Theodore","SchoolName":"Mary W Burroughs Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"10237000935","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Maryvale Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10237000936","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Eight Mile","SchoolName":"Mattie T Blount High School","SchoolType":"High","Rating":2,"NCESID":"10237000900","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Maude Saunders Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120198002026","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Max Bruner Junior Middle School","SchoolType":"Middle","Rating":7,"NCESID":"120138001352","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Citronelle","SchoolName":"Mc David Jones Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10237001437","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Meadowlake Elementary","SchoolType":"Elementary","Rating":4,"NCESID":"10237001619","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Merriam Cherry Street Elementary","SchoolType":"Elementary","Rating":5,"NCESID":"120009000043","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Merritt Brown Middle School","SchoolType":"Middle","Rating":4,"NCESID":"120009002589","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Milton High School","SchoolType":"High","Rating":4,"NCESID":"120165001826","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Mobile County Training Middle School","SchoolType":"Middle","Rating":3,"NCESID":"10237000939","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Mobile Mental Health Center","SchoolType":"Other","Rating":null,"NCESID":"10237001605","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Molino","SchoolName":"Molino Park Elementary","SchoolType":"Elementary","Rating":9,"NCESID":"120051004081","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Montclair Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120051000801","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Morningside Elementary School","SchoolType":"Elementary","Rating":2,"NCESID":"10237000940","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Mossy Head School","SchoolType":"Elementary","Rating":8,"NCESID":"120198007324","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Lynn Haven","SchoolName":"Mowat Middle School","SchoolType":"Middle","Rating":5,"NCESID":"120009000063","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Geneva","SchoolName":"Mulkey Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10164000568","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Murphy High School","SchoolType":"High","Rating":4,"NCESID":"10237000942","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Myrtle Grove Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"120051000802","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"N. B. Cook Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"120051003581","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Theodore","SchoolName":"Nan Gray Davis Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"10237000910","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Navarre","SchoolName":"Navarre High School","SchoolType":"High","Rating":5,"NCESID":"120165003122","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Navy Point Elementary School","SchoolType":"Elementary","Rating":2,"NCESID":"120051000803","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"New Horizons Learning Center","SchoolType":"Other","Rating":null,"NCESID":"120009003147","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Niceville","SchoolName":"Niceville Senior High School","SchoolType":"High","Rating":7,"NCESID":"120138001333","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Bay Minette","SchoolName":"North Baldwin Center For Technology","SchoolType":"Other","Rating":null,"NCESID":"10027000664","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"North Bay Haven Career Academy","SchoolType":"Other","Rating":null,"NCESID":"120009007903","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"North Bay Haven Charter Academy Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120009007896","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"North Bay Haven Charter Academy Middle School","SchoolType":"Middle","Rating":10,"NCESID":"120009007791","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Axis","SchoolName":"North Mobile County Middle School","SchoolType":"Middle","Rating":8,"NCESID":"10237002136","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Northside Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120009000065","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Century","SchoolName":"Northview High School","SchoolType":"High","Rating":3,"NCESID":"120051002995","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Northwest Florida Ballet Academie","SchoolType":"Other","Rating":null,"NCESID":"120138003880","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Northwood Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120138001334","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"O. J. Semmes Elementary School","SchoolType":"Elementary","Rating":1,"NCESID":"120051000809","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Oakcrest Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120051000804","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Okaloosa Academy","SchoolType":"Other","Rating":null,"NCESID":"120138003088","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Okaloosa Online Non Franchised","SchoolType":"Other","Rating":null,"NCESID":"120138008315","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Okaloosa Regional Detention","SchoolType":"Other","Rating":null,"NCESID":"120138003621","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Valparaiso","SchoolName":"Okaloosa Stemm Center","SchoolType":"Other","Rating":null,"NCESID":"120138008072","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Okaloosa Technical College","SchoolType":"Other","Rating":null,"NCESID":"120138002443","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Okaloosa Virtual Franchise","SchoolType":"Other","Rating":null,"NCESID":"120138007168","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Okaloosa Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120138007675","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Okaloosa Youth Academy","SchoolType":"Other","Rating":null,"NCESID":"120138003447","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Old Shell Road Magnet School","SchoolType":"Other","Rating":null,"NCESID":"10237000943","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Olive J Dodge Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"10237000915","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Orange Beach","SchoolName":"Orange Beach Elementary School","SchoolType":"Elementary","Rating":null,"NCESID":"10358102554","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Orange Beach","SchoolName":"Orange Beach Middle High School","SchoolType":"High","Rating":null,"NCESID":"10358102555","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Orchard Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"10237000944","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Gulf Breeze","SchoolName":"Oriole Beach Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"120165002258","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Orourke Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10237001813","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Oscar Patterson Academy","SchoolType":"Other","Rating":null,"NCESID":"120009010622","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Pace","SchoolName":"Pace High School","SchoolType":"High","Rating":6,"NCESID":"120165001830","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Pace Program","SchoolType":"Other","Rating":null,"NCESID":"120051003057","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Palm Bay Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120009008597","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Palm Bay Preparatory Academy 6-12","SchoolType":"Other","Rating":null,"NCESID":"120009007472","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Parker Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120009000052","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City Beach","SchoolName":"Patronis Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"120009002976","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Paxton","SchoolName":"Paxton School","SchoolType":"High","Rating":5,"NCESID":"120198002020","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Pace","SchoolName":"Pea Ridge Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120165002097","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Irvington","SchoolName":"Pearl Haskew Elementary","SchoolType":"Elementary","Rating":4,"NCESID":"10237001620","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola Beach","SchoolName":"Pensacola Beach Elementary School Inc","SchoolType":"Elementary","Rating":null,"NCESID":"120051003848","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Pensacola High School","SchoolType":"High","Rating":4,"NCESID":"120051000805","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Pensacola State Charter Academy","SchoolType":"Other","Rating":null,"NCESID":"120051010638","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Perdido","SchoolName":"Perdido Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"10027000062","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Bayou La Batre","SchoolName":"Peter F Alba Middle School","SchoolType":"Middle","Rating":8,"NCESID":"10237000895","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Phillips Preparatory Middle School","SchoolType":"Middle","Rating":8,"NCESID":"10237000947","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Pillans Middle School","SchoolType":"Middle","Rating":2,"NCESID":"10237000946","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Pine Forest High School","SchoolType":"High","Rating":2,"NCESID":"120051000837","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Bay Minette","SchoolName":"Pine Grove Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10027001715","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Pine Meadow Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"120051000806","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Pleasant Grove Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"120051000807","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Covington County","City":"Andalusia","SchoolName":"Pleasant Home School","SchoolType":"Other","Rating":null,"NCESID":"10093000361","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Brewton","SchoolName":"Pollard Mc Call Junior High School","SchoolType":"High","Rating":6,"NCESID":"10135000489","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Holmes County","City":"Ponce De Leon","SchoolName":"Ponce De Leon Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120090002071","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Holmes County","City":"Ponce De Leon","SchoolName":"Ponce De Leon High School","SchoolType":"High","Rating":5,"NCESID":"120090001049","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Holmes County","City":"Graceville","SchoolName":"Poplar Springs High School","SchoolType":"High","Rating":5,"NCESID":"120090001046","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gulf County","City":"Port St Joe","SchoolName":"Port St. Joe Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120069000867","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gulf County","City":"Port St Joe","SchoolName":"Port St. Joe High School","SchoolType":"High","Rating":4,"NCESID":"120069000868","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gulf County","City":"Port St Joe","SchoolName":"Prek Ese","SchoolType":"Other","Rating":null,"NCESID":"120069008466","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"R. C. Lipscomb Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120051000439","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Atmore","SchoolName":"Rachel Patterson Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10135001661","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Radford M Locklin Technical College","SchoolType":"Other","Rating":null,"NCESID":"120165002257","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Cantonment","SchoolName":"Ransom Middle School","SchoolType":"Middle","Rating":6,"NCESID":"120051002600","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Houston County","City":"Rehobeth","SchoolName":"Rehobeth Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"10177002078","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Houston County","City":"Dothan","SchoolName":"Rehobeth High School","SchoolType":"High","Rating":6,"NCESID":"10177000615","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Houston County","City":"Rehobeth","SchoolName":"Rehobeth Middle School","SchoolType":"Middle","Rating":7,"NCESID":"10177002077","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Houston County","City":"Dothan","SchoolName":"Rehobeth Primary School","SchoolType":"Elementary","Rating":10,"NCESID":"10177002668","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Reinhardt Holm Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120051000820","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Richbourg School","SchoolType":"Other","Rating":null,"NCESID":"120138007622","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Rising Leaders Academy","SchoolType":"Other","Rating":null,"NCESID":"120009008094","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Riverside Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120138001337","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Satsuma","SchoolName":"Robert E Lee Elementary","SchoolType":"Elementary","Rating":10,"NCESID":"10018902196","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Robertsdale","SchoolName":"Robertsdale Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"10027001716","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Robertsdale","SchoolName":"Robertsdale High School","SchoolType":"High","Rating":8,"NCESID":"10027000024","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Spanish Fort","SchoolName":"Rockwell Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"10027000550","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Rosenwald High School","SchoolType":"High","Rating":1,"NCESID":"120009007763","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Robertsdale","SchoolName":"Rosinton School","SchoolType":"Elementary","Rating":7,"NCESID":"10027000065","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Washington County","City":"Chipley","SchoolName":"Roulhac Middle School","SchoolType":"Middle","Rating":7,"NCESID":"120201002031","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"Rutherford High School","SchoolType":"High","Rating":2,"NCESID":"120009000064","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Pace","SchoolName":"S. S. Dixon Intermediate School","SchoolType":"Middle","Rating":7,"NCESID":"120165002959","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Pace","SchoolName":"S. S. Dixon Primary School","SchoolType":"Elementary","Rating":null,"NCESID":"120165001828","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Irvington","SchoolName":"Saint Elmo Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10237001732","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Samson","SchoolName":"Samson Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10166001771","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Samson","SchoolName":"Samson High School","SchoolType":"High","Rating":5,"NCESID":"10166000571","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Samson","SchoolName":"Samson Middle School","SchoolType":"Middle","Rating":8,"NCESID":"10166001772","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Santa Rosa High School","SchoolType":"High","Rating":null,"NCESID":"120165002408","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Santa Rosa Online Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120165007727","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Santa Rosa Virtual Franchise","SchoolType":"Other","Rating":null,"NCESID":"120165007684","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Saraland","SchoolName":"Saraland Early Education Center","SchoolType":"Other","Rating":null,"NCESID":"10018502427","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Saraland","SchoolName":"Saraland Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"10018500952","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Saraland","SchoolName":"Saraland High School","SchoolType":"High","Rating":7,"NCESID":"10018502137","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Saraland","SchoolName":"Saraland Middle School Adams Campus","SchoolType":"Middle","Rating":10,"NCESID":"10018500893","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Satsuma","SchoolName":"Satsuma High School","SchoolType":"High","Rating":10,"NCESID":"10018902195","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Scenic Heights Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120051000808","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Santa Rosa Beach","SchoolName":"Seaside Neighborhood School","SchoolType":"Other","Rating":null,"NCESID":"120198003138","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Semmes","SchoolName":"Semmes Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10237001560","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Semmes","SchoolName":"Semmes Middle School","SchoolType":"Middle","Rating":5,"NCESID":"10237000955","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Shalimar","SchoolName":"Shalimar Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"120138001341","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Sherwood Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"120051000810","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Shoal River Middle School","SchoolType":"Middle","Rating":8,"NCESID":"120138001325","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Silver Sands-Excep. Children","SchoolType":"Other","Rating":null,"NCESID":"120138001336","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Silverhill","SchoolName":"Silverhill School","SchoolType":"Elementary","Rating":5,"NCESID":"10027000066","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Slocomb","SchoolName":"Slocomb Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"10166001793","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Slocomb","SchoolName":"Slocomb High School","SchoolType":"High","Rating":5,"NCESID":"10166001519","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Geneva County","City":"Slocomb","SchoolName":"Slocomb Middle School","SchoolType":"Middle","Rating":10,"NCESID":"10166001794","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Sneads","SchoolName":"Sneads Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"120096001071","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Jackson County","City":"Sneads","SchoolName":"Sneads High School","SchoolType":"High","Rating":4,"NCESID":"120096001070","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Robertsdale","SchoolName":"South Baldwin Center For Technology","SchoolType":"Other","Rating":null,"NCESID":"10027000665","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Santa Rosa Beach","SchoolName":"South Walton High School","SchoolType":"High","Rating":8,"NCESID":"120198003941","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Southport","SchoolName":"Southport Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"120009000053","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Southside Primary School","SchoolType":"Elementary","Rating":7,"NCESID":"120138007669","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Spanish Fort","SchoolName":"Spanish Fort Elementary School","SchoolType":"Elementary","Rating":10,"NCESID":"10027000067","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Spanish Fort","SchoolName":"Spanish Fort High School","SchoolType":"High","Rating":10,"NCESID":"10027002073","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Spanish Fort","SchoolName":"Spanish Fort Middle School","SchoolType":"Middle","Rating":10,"NCESID":"10027001888","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Spencer Westlawn Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237000966","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"St. Andrew School At Oakland Terrace","SchoolType":"Elementary","Rating":1,"NCESID":"120009000055","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Stapleton","SchoolName":"Stapleton School","SchoolType":"Elementary","Rating":8,"NCESID":"10027000068","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Loxley","SchoolName":"Stonebridge Elementary","SchoolType":"Elementary","Rating":10,"NCESID":"10027002544","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Success Academy","SchoolType":"Other","Rating":null,"NCESID":"120051002557","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Summerdale","SchoolName":"Summerdale School","SchoolType":"Elementary","Rating":8,"NCESID":"10027000069","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City Beach","SchoolName":"Surfside Middle School","SchoolType":"Middle","Rating":7,"NCESID":"120009002665","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Baldwin County","City":"Bon Secour","SchoolName":"Swift Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10027000070","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"T. R. Jackson Prek Center","SchoolType":"Other","Rating":null,"NCESID":"120165001822","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Wilmer","SchoolName":"Tanner Williams Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"10237000960","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Tap Pk Babies","SchoolType":"Other","Rating":null,"NCESID":"120051008573","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"Tapp Child Care","SchoolType":"Other","Rating":null,"NCESID":"120165008644","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Taylor White Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"10237002202","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City","SchoolName":"The Collegiate School At Fsu Pc","SchoolType":"Other","Rating":null,"NCESID":"120202010841","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Jackson County","City":"Graceville","SchoolName":"The Dove (Developing Opportunities Thru Voc. Ed.)","SchoolType":"Other","Rating":null,"NCESID":"120096007112","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"The Pathway","SchoolType":"Other","Rating":null,"NCESID":"10237001038","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Theodore","SchoolName":"Theodore High School","SchoolType":"High","Rating":2,"NCESID":"10237001688","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Pace","SchoolName":"Thomas L Sims Middle School","SchoolType":"Middle","Rating":8,"NCESID":"120165003504","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Prichard","SchoolName":"Tl Faulkner School","SchoolType":"Other","Rating":null,"NCESID":"10237001083","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"Tommy Smith Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"120009000059","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Brewton","SchoolName":"Tr Miller High School","SchoolType":"High","Rating":10,"NCESID":"10045000216","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Tyndall Afb","SchoolName":"Tyndall Academy","SchoolType":"Other","Rating":null,"NCESID":"120009000068","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Ucp Of Mobile Inc","SchoolType":"Other","Rating":null,"NCESID":"10237001624","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Panama City","SchoolName":"University Academy Sabl Inc","SchoolType":"Other","Rating":null,"NCESID":"120009008103","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Santa Rosa Beach","SchoolName":"Van R. Butler Elementary School","SchoolType":"Elementary","Rating":9,"NCESID":"120198002023","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Washington County","City":"Vernon","SchoolName":"Vernon Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120201002033","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Washington County","City":"Vernon","SchoolName":"Vernon High School","SchoolType":"High","Rating":3,"NCESID":"120201002029","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Washington County","City":"Vernon","SchoolName":"Vernon Middle School","SchoolType":"Middle","Rating":5,"NCESID":"120201002587","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"W H Council Traditional School","SchoolType":"Other","Rating":null,"NCESID":"10237000907","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Baldwin County","City":"Daphne","SchoolName":"W J Carroll Intermediate School","SchoolType":"Other","Rating":null,"NCESID":"10027000056","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"East Brewton","SchoolName":"W S Neal Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"10135001505","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"East Brewton","SchoolName":"W S Neal High School","SchoolType":"High","Rating":4,"NCESID":"10135000492","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"East Brewton","SchoolName":"W S Neal Middle School","SchoolType":"Middle","Rating":5,"NCESID":"10135001506","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"W. C. Pryor Middle School","SchoolType":"Middle","Rating":5,"NCESID":"120138001339","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Milton","SchoolName":"W. H. Rhodes Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120165002098","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Liberty County","City":"Bristol","SchoolName":"W. R. Tolar K-8 School","SchoolType":"Middle","Rating":7,"NCESID":"120117001206","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Crestview","SchoolName":"Walker Elementary School","SchoolType":"Elementary","Rating":8,"NCESID":"120138002682","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Pace","SchoolName":"Wallace Lake K-8","SchoolType":"Other","Rating":null,"NCESID":"120165009041","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Bay County","City":"Youngstown","SchoolName":"Waller Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120009000056","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Walton Academy Inc.","SchoolType":"Other","Rating":null,"NCESID":"120198004458","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Walton County Jail Program","SchoolType":"Other","Rating":null,"NCESID":"120198007918","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Walton High School","SchoolType":"High","Rating":7,"NCESID":"120198002025","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Walton Initiative For Success In Education (Wise)","SchoolType":"Other","Rating":null,"NCESID":"120198007690","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Walton Learning Center","SchoolType":"Other","Rating":null,"NCESID":"120198003527","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Walton Middle School","SchoolType":"Middle","Rating":7,"NCESID":"120198002024","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Walton Virtual Franchise","SchoolType":"Other","Rating":null,"NCESID":"120198007734","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Walton Virtual School Full Time","SchoolType":"Other","Rating":null,"NCESID":"120198007730","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"Walton Virtual School Wcsd","SchoolType":"Other","Rating":null,"NCESID":"120198008849","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Warrington Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120051000814","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Warrington Preparatory Academy","SchoolType":"Other","Rating":null,"NCESID":"120051000815","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Washington County","City":"Chipley","SchoolName":"Washington Academy Of Varying Exceptionalities (Wave)","SchoolType":"Other","Rating":null,"NCESID":"120201008668","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Washington County","City":"Chipley","SchoolName":"Washington Institute For Specialized Education","SchoolType":"Other","Rating":null,"NCESID":"120201007647","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"Washington Senior High School","SchoolType":"High","Rating":3,"NCESID":"120051002169","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Washington County","City":"Chipley","SchoolName":"Washington Virtual Franchise","SchoolType":"Other","Rating":null,"NCESID":"120201008010","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Washington County","City":"Chipley","SchoolName":"Washington Virtual Instruction Program","SchoolType":"Other","Rating":null,"NCESID":"120201007667","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Mobile County","City":"Mobile","SchoolName":"Wc Griggs Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"10237000965","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Prichard","SchoolName":"Wd Robbins Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"10237000949","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Bay County","City":"Panama City Beach","SchoolName":"West Bay Elementary School","SchoolType":"Elementary","Rating":6,"NCESID":"120009008453","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Walton County","City":"Defuniak Springs","SchoolName":"West Defuniak Elementary School","SchoolType":"Elementary","Rating":7,"NCESID":"120198002018","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Escambia County","City":"Pensacola","SchoolName":"West Florida High School/Technical","SchoolType":"High","Rating":7,"NCESID":"120051003703","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gadsden County","City":"Quincy","SchoolName":"West Gadsden Middle School","SchoolType":"Middle","Rating":2,"NCESID":"120060008590","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Navarre","SchoolName":"West Navarre Intermediate School","SchoolType":"Middle","Rating":7,"NCESID":"120165003665","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Navarre","SchoolName":"West Navarre Primary School","SchoolType":"Elementary","Rating":null,"NCESID":"120165002960","State":"","Excluded":true,"ExcludedReason":"Thomas Verified Grade: Unranked"},
{"County":"Escambia County","City":"Pensacola","SchoolName":"West Pensacola Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120051000817","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gulf County","City":"Wewahitchka","SchoolName":"Wewahitchka Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120069002176","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Gulf County","City":"Wewahitchka","SchoolName":"Wewahitchka High School","SchoolType":"High","Rating":4,"NCESID":"120069000870","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Prichard","SchoolName":"Whitley Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"10237000968","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Wilmer","SchoolName":"Wilmer Elementary School","SchoolType":"Elementary","Rating":5,"NCESID":"10237000970","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Santa Rosa County","City":"Gulf Breeze","SchoolName":"Woodlawn Beach Middle School","SchoolType":"Middle","Rating":6,"NCESID":"120165004446","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Mobile County","City":"Mobile","SchoolName":"Wp Davidson High School","SchoolType":"High","Rating":6,"NCESID":"10237000912","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Okaloosa County","City":"Fort Walton Beach","SchoolName":"Wright Elementary School","SchoolType":"Elementary","Rating":4,"NCESID":"120138001340","State":"","Excluded":false,"ExcludedReason":""},
{"County":"Covington County","City":"Lockhart","SchoolName":"Ws Harlan Elementary School","SchoolType":"Elementary","Rating":3,"NCESID":"10093000364","State":"","Excluded":false,"ExcludedReason":""}
];
state.mapTheme = 'hub';
state.returnTheme = 'hub';

function normalizeName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/\./g, '')
    .replace(/\b(sch|school)\b/g, '')
    .replace(/\bsenior\b/g, '')
    .replace(/\bjunior\b/g, '')
    .replace(/\bjr\b/g, '')
    .replace(/\bsr\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanNces(value) {
  const raw = String(value || '').trim();
  if (!raw || raw.includes('E+')) return '';
  return raw.replace(/\.0$/, '');
}

function simpleNameKey(name) {
  return normalizeName(name)
    .replace(/\belementary\b/g, 'elem')
    .replace(/\bmiddle\b/g, 'mid')
    .replace(/\bhigh\b/g, 'high')
    .replace(/\s+/g, ' ')
    .trim();
}

const ratingByNces = new Map();
const ratingByNameCounty = new Map();
const ratingByNameCity = new Map();
const ratingByName = new Map();

schoolRatingRecords.forEach(rec => {
  const id = cleanNces(rec.NCESID);
  const nameKey = simpleNameKey(rec.SchoolName);
  const countyKey = normalizeName(rec.County).replace(/ county$/, '');
  const cityKey = normalizeName(rec.City);
  if (id) ratingByNces.set(id, rec);
  if (nameKey && countyKey) ratingByNameCounty.set(`${nameKey}|${countyKey}`, rec);
  if (nameKey && cityKey) ratingByNameCity.set(`${nameKey}|${cityKey}`, rec);
  if (nameKey && !ratingByName.has(nameKey)) ratingByName.set(nameKey, rec);
});

function tokenSet(str) {
  const stop = new Set(['school','elementary','elem','middle','mid','high','senior','junior','jr','sr','the','of','academy','public','charter','inc']);
  return simpleNameKey(str).split(' ').filter(t => t && !stop.has(t));
}

function ratingForSchoolName(input) {
  const props = typeof input === 'object' && input !== null ? input : { NAME: input };
  const name = props.NAME || '';
  const schoolKey = simpleNameKey(name);
  const city = normalizeName(props.CITY || '');
  const county = normalizeName(props.NMCNTY || '').replace(/ county$/, '');
  const nces = cleanNces(props.NCESSCH || '');

  if (nces && ratingByNces.has(nces)) return ratingByNces.get(nces);
  if (ratingByNameCounty.has(`${schoolKey}|${county}`)) return ratingByNameCounty.get(`${schoolKey}|${county}`);
  if (ratingByNameCity.has(`${schoolKey}|${city}`)) return ratingByNameCity.get(`${schoolKey}|${city}`);
  if (ratingByName.has(schoolKey)) return ratingByName.get(schoolKey);

  let best = null;
  let bestScore = 0;
  const nt = tokenSet(name);
  for (const rec of schoolRatingRecords) {
    const rt = tokenSet(rec.SchoolName);
    if (!rt.length || !nt.length) continue;
    const common = rt.filter(t => nt.includes(t)).length;
    let score = common / Math.max(rt.length, nt.length);
    if (rec.City && city && normalizeName(rec.City) === city) score += 0.12;
    if (rec.County && county && normalizeName(rec.County).replace(/ county$/,'') === county) score += 0.20;
    if (score > bestScore) { bestScore = score; best = rec; }
  }
  return bestScore >= 0.72 ? best : null;
}

function avg(nums) {
  const clean = nums.filter(n => typeof n === 'number' && !Number.isNaN(n));
  if (!clean.length) return null;
  return clean.reduce((a,b)=>a+b,0) / clean.length;
}

function gradeForScore(score) {
  if (score === null || score === undefined) return 'Pending';
  if (score >= 9) return 'A';
  if (score >= 8) return 'B';
  if (score >= 7) return 'C';
  if (score >= 6) return 'D';
  return 'F';
}

function colorForSchoolScore(score) {
  if (score === null || score === undefined) return '#d0d5dd';
  if (score >= 9) return '#1f8f4d';
  if (score >= 8) return '#74b816';
  if (score >= 7) return '#f2c94c';
  if (score >= 6) return '#f2994a';
  return '#d64545';
}

function ratedSchoolsLocatedInSubmarket(name) {
  if (!state.schoolsLoaded) return [];
  return state.schools
    .filter(s => s.properties.SubmarketName === name)
    .filter(s => normalizeGreatSchoolsRating(s.properties.GreatSchoolsRating) !== null)
    .map(s => ({
      SchoolName: s.properties.NAME,
      SchoolType: s.properties.RatingSchoolType || s.properties.SchoolType,
      Rating: s.properties.GreatSchoolsRating,
      Submarket: s.properties.SubmarketName
    }));
}

function ratedSchoolsLocatedInFeatures(features) {
  if (!state.schoolsLoaded) return [];
  const ids = new Set(features.map(f => f.properties.SubmarketID));
  return state.schools
    .filter(s => ids.has(s.properties.SubmarketID))
    .filter(s => normalizeGreatSchoolsRating(s.properties.GreatSchoolsRating) !== null)
    .map(s => ({
      SchoolName: s.properties.NAME,
      SchoolType: s.properties.RatingSchoolType || s.properties.SchoolType,
      Rating: s.properties.GreatSchoolsRating,
      Submarket: s.properties.SubmarketName
    }));
}

function buildScoreSummary(rows) {
  const typeRows = type => rows.filter(r => r.SchoolType === type || (type === 'Elementary' && r.SchoolType === 'K-6'));
  return {
    overall: avg(rows.map(r => r.Rating)),
    elementary: avg(typeRows('Elementary').map(r => r.Rating)),
    middle: avg(typeRows('Middle').map(r => r.Rating)),
    high: avg(typeRows('High').map(r => r.Rating)),
    count: rows.length,
    elementaryCount: typeRows('Elementary').length,
    middleCount: typeRows('Middle').length,
    highCount: typeRows('High').length,
    rows
  };
}

function scoreSummaryForSubmarket(name) {
  // Ratings are based on Option A: rated schools physically located inside the selected submarket polygon.
  // Unrated schools are ignored; they are never counted as zero.
  return buildScoreSummary(ratedSchoolsLocatedInSubmarket(name));
}

function scoreSummaryForFeatures(features) {
  return buildScoreSummary(ratedSchoolsLocatedInFeatures(features));
}

function fmtScore(v) {
  return v === null || v === undefined ? 'Pending' : v.toFixed(1);
}

function fmt(v, suffix = '') {
  if (v === null || v === undefined || v === '') return 'Coming Soon';
  if (typeof v === 'number') return `${v.toLocaleString()}${suffix}`;
  return `${v}${suffix}`;
}



function submarketDemoKey(name) {
  if (!name) return '';
  if (name === 'Eglin AFB') return 'Egland AFB';
  return name;
}

function demoForSubmarket(name) {
  if (!state.demographics || !state.demographics.submarkets) return null;
  return state.demographics.submarkets[submarketDemoKey(name)] || null;
}

function demosForFeatures(features) {
  return features.map(f => demoForSubmarket(f.properties.DisplayName)).filter(Boolean);
}

function snapshotWeightedRowsFromPointFeatures(features, centerLatLng, radiusMiles, getDemo) {
  return (features || [])
    .map(feature => {
      const demo = getDemo(feature);
      const latLng = marketSnapshotFeatureLatLng(feature);
      if (!demo || !latLng) return null;
      const distance = centerLatLng.distanceTo(latLng) / 1609.344;
      if (!Number.isFinite(distance) || distance > radiusMiles) return null;
      return {
        feature,
        distance,
        overlap: Math.max(0.15, 1 - (distance / Math.max(radiusMiles, 0.25))),
        demo
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.overlap - a.overlap || a.distance - b.distance);
}

function applyAcsMeanIncomeValues(valuesByGeoid) {
  if (!valuesByGeoid || typeof valuesByGeoid !== 'object') return 0;
  let applied = 0;
  (state.demographicsBlockGroups || []).forEach(feature => {
    const p = feature.properties || (feature.properties = {});
    const geoid = String(p.GEOID || '').trim();
    const aggregateIncome = Number(valuesByGeoid[geoid]);
    const households = Number(p.households || p.occupied_housing_units || 0);
    if (geoid && Number.isFinite(aggregateIncome) && aggregateIncome >= 0 && Number.isFinite(households) && households > 0) {
      p.aggregate_household_income = aggregateIncome;
      p.mean_household_income = aggregateIncome / households;
      applied += 1;
    }
  });
  state.acsMeanIncomeLoaded = applied > 0;
  return applied;
}

function parseAcsAggregateIncomeTable(text) {
  const lines = String(text || '').split(/\r?\n/).filter(Boolean);
  if (!lines.length) throw new Error('ACS aggregate-income table was empty.');
  const clean = value => String(value ?? '').replace(/^\uFEFF/, '').replace(/^"|"$/g, '').trim();
  const headers = lines[0].split('|').map(clean);
  const geoIdx = headers.findIndex(h => h === 'GEO_ID' || h === 'GEOID');
  const estIdx = headers.findIndex(h => h === 'B19025_E001' || h === 'B19025_001E' || /^B19025_.*E.*001$/i.test(h));
  if (geoIdx < 0 || estIdx < 0) throw new Error('ACS B19025 columns were not found in the summary file.');
  const values = {};
  for (let i = 1; i < lines.length; i += 1) {
    const parts = lines[i].split('|');
    if (parts.length <= Math.max(geoIdx, estIdx)) continue;
    const geoId = clean(parts[geoIdx]);
    // Summary-level 150 = Census block group. Restrict to Alabama (01) and Florida (12),
    // matching the bundled Market Preview ACS geography file.
    const match = geoId.match(/^1500000US(01|12)(\d{10})$/);
    if (!match) continue;
    const estimate = Number(clean(parts[estIdx]));
    if (!Number.isFinite(estimate) || estimate < 0) continue;
    values[match[1] + match[2]] = estimate;
  }
  return values;
}

function readAcsMeanIncomeCache() {
  try {
    const raw = localStorage.getItem(ACS_MEAN_INCOME_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.savedAt || !parsed.values) return null;
    if ((Date.now() - Number(parsed.savedAt)) > ACS_MEAN_INCOME_CACHE_MAX_AGE_MS) return null;
    return parsed.values;
  } catch (err) {
    return null;
  }
}

function writeAcsMeanIncomeCache(values) {
  try {
    localStorage.setItem(ACS_MEAN_INCOME_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), values }));
  } catch (err) {
    console.warn('ACS mean-income browser cache could not be written', err);
  }
}

async function ensureAcsMeanIncomeLoaded() {
  if (state.acsMeanIncomeLoaded) return true;
  if (state.acsMeanIncomeLoadPromise) return state.acsMeanIncomeLoadPromise;
  state.acsMeanIncomeLoadPromise = (async () => {
    const cached = readAcsMeanIncomeCache();
    if (cached && applyAcsMeanIncomeValues(cached) > 0) return true;

    const response = await fetch(ACS_MEAN_INCOME_SOURCE_URL, { cache: 'force-cache' });
    if (!response.ok) throw new Error(`ACS B19025 request failed (${response.status}).`);
    const values = parseAcsAggregateIncomeTable(await response.text());
    const applied = applyAcsMeanIncomeValues(values);
    if (!applied) throw new Error('ACS B19025 did not match any bundled Alabama/Florida block groups.');
    writeAcsMeanIncomeCache(values);
    return true;
  })().catch(err => {
    console.warn('ACS Mean Income could not be loaded', err);
    state.acsMeanIncomeLoaded = false;
    return false;
  }).finally(() => {
    state.acsMeanIncomeAttempted = true;
    state.acsMeanIncomeLoadPromise = null;
  });
  return state.acsMeanIncomeLoadPromise;
}

function weightedRowsFromDemographicSource(centerLatLng, radiusMiles) {
  const loaded = state.demographicsBlockGroupsLoaded && Array.isArray(state.demographicsBlockGroups) && state.demographicsBlockGroups.length;
  if (!loaded) {
    return {
      rows: [],
      source: 'block_groups_unavailable',
      note: 'The bundled ACS 2020-2024 block-group radius dataset is not available.'
    };
  }
  const rows = snapshotWeightedRowsFromPointFeatures(
    state.demographicsBlockGroups,
    centerLatLng,
    radiusMiles,
    feature => ({ current: feature.properties || {}, forecast_5yr: null })
  );
  return {
    rows,
    source: rows.length ? 'block_group_centers' : 'block_group_centers_empty',
    note: rows.length
      ? 'Radius estimates use the bundled ACS 2020-2024 block-group population-center dataset with household-weighted demographic values.'
      : 'No ACS block-group population centers fall inside this radius.'
  };
}

function aggregateDemographicsWeighted(rows) {
  const valid = (rows || []).map(row => ({
    feature: row.feature,
    demo: row.demo,
    weight: Math.max(0, Math.min(1, Number(row.weight || row.overlap || 0)))
  })).filter(row => row.demo && row.demo.current && row.weight > 0);
  if (!valid.length) return null;

  const weightedAverage = (field, weightField) => {
    let totalWeight = 0;
    let totalValue = 0;
    valid.forEach(row => {
      const source = row.demo.current || {};
      const value = Number(source[field]);
      const baseWeight = Number(source[weightField] || 0) * row.weight;
      if (Number.isFinite(value) && Number.isFinite(baseWeight) && baseWeight > 0) {
        totalWeight += baseWeight;
        totalValue += value * baseWeight;
      }
    });
    return totalWeight ? totalValue / totalWeight : null;
  };

  const weightedMedianLocal = (field, weightField) => {
    const values = [];
    valid.forEach(row => {
      const source = row.demo.current || {};
      const value = Number(source[field]);
      const weight = Number(source[weightField] || 0) * row.weight;
      if (Number.isFinite(value) && Number.isFinite(weight) && weight > 0) values.push({ v: value, w: weight });
    });
    if (!values.length) return null;
    values.sort((a, b) => a.v - b.v);
    const totalWeight = values.reduce((acc, item) => acc + item.w, 0);
    let cumulative = 0;
    for (const item of values) {
      cumulative += item.w;
      if (cumulative >= totalWeight / 2) return item.v;
    }
    return values[values.length - 1].v;
  };

  return {
    current: {
      population: Math.round(valid.reduce((acc, row) => acc + Number(row.demo.current.population || 0) * row.weight, 0)),
      households: Math.round(valid.reduce((acc, row) => acc + Number(row.demo.current.households || 0) * row.weight, 0)),
      median_household_income: Math.round(weightedMedianLocal('median_household_income', 'households') || 0),
      mean_household_income: (() => {
        let allocatedIncome = 0;
        let allocatedHouseholds = 0;
        valid.forEach(row => {
          const source = row.demo.current || {};
          const aggregateIncome = Number(source.aggregate_household_income);
          const households = Number(source.households || 0);
          if (Number.isFinite(aggregateIncome) && aggregateIncome >= 0 && Number.isFinite(households) && households > 0) {
            allocatedIncome += aggregateIncome * row.weight;
            allocatedHouseholds += households * row.weight;
          }
        });
        return allocatedHouseholds > 0 ? Math.round(allocatedIncome / allocatedHouseholds) : null;
      })(),
      median_age: weightedAverage('median_age', 'population'),
      owner_occupancy_pct: weightedAverage('owner_occupancy_pct', 'occupied_housing_units'),
      bachelors_plus_pct: weightedAverage('bachelors_plus_pct', 'population_25_plus')
    },
    forecast_5yr: null,
    audit: { geographies_with_data: valid.length, geographies_total: rows.length }
  };
}

function weightedAvg(rows, field, weightField='population') {
  let totalWeight = 0;
  let totalValue = 0;
  rows.forEach(row => {
    const v = Number(row[field]);
    const w = Math.max(0, Number(row[weightField] || 0));
    if (Number.isFinite(v) && Number.isFinite(w) && w > 0) {
      totalValue += v * w;
      totalWeight += w;
    }
  });
  return totalWeight ? totalValue / totalWeight : null;
}

function aggregateDemographics(features) {
  const rows = demosForFeatures(features);
  if (!rows.length) return null;
  const cur = rows.map(d => d.current || {});
  const fc = rows.map(d => d.forecast_5yr || {});
  const sum = (arr, field) => Math.round(arr.reduce((a,r) => a + Number(r[field] || 0), 0));
  return {
    current: {
      population: sum(cur, 'population'),
      households: sum(cur, 'households'),
      median_household_income: Math.round(weightedAvg(cur, 'median_household_income') || 0),
      median_age: weightedAvg(cur, 'median_age'),
      owner_occupancy_pct: weightedAvg(cur, 'owner_occupancy_pct', 'occupied_housing_units'),
      bachelors_plus_pct: weightedAvg(cur, 'bachelors_plus_pct', 'population_25_plus'),
      population_growth_prior_5yr_pct: weightedAvg(cur, 'population_growth_prior_5yr_pct')
    },
    forecast_5yr: {
      population: sum(fc, 'population'),
      households: sum(fc, 'households'),
      median_household_income: Math.round(weightedAvg(fc, 'median_household_income') || 0),
      median_age: weightedAvg(fc, 'median_age'),
      owner_occupancy_pct: weightedAvg(fc, 'owner_occupancy_pct', 'occupied_housing_units'),
      bachelors_plus_pct: weightedAvg(fc, 'bachelors_plus_pct', 'population_25_plus'),
      population_growth_next_5yr_pct: weightedAvg(fc, 'population_growth_next_5yr_pct')
    },
    audit: { submarkets_with_data: rows.length, submarkets_total: features.length }
  };
}

function fmtMoney(v) {
  if (v === null || v === undefined || Number.isNaN(Number(v)) || Number(v) <= 0) return 'N/A';
  return '$' + Math.round(Number(v)).toLocaleString();
}

function fmtPct(v) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return 'N/A';
  return Number(v).toFixed(1) + '%';
}

function fmtOne(v) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return 'N/A';
  return Number(v).toFixed(1);
}

function fmtDistanceMiles(v) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return 'N/A';
  return `${Number(v).toFixed(1)} mi`;
}

function marketSnapshotRadiusLabel(radiusMiles) {
  return `${radiusMiles} mile${Number(radiusMiles) === 1 ? '' : 's'}`;
}

function incomeBandLowerBound(label) {
  const raw = String(label || '').toLowerCase().replace(/income/g, '').replace(/,/g, '').replace(/\$/g, '').trim();
  if (raw.includes('less than')) return 0;
  if (raw.includes('above') || raw.includes('or more')) {
    const m = raw.match(/(\d+(?:\.\d+)?)\s*k/);
    if (m) return Number(m[1]) * 1000;
    const n = raw.match(/\d+/);
    return n ? Number(n[0]) : 999999999;
  }
  const k = raw.match(/(\d+(?:\.\d+)?)\s*k/);
  if (k) return Number(k[1]) * 1000;
  const n = raw.match(/\d+/);
  return n ? Number(n[0]) : 999999999;
}

function marketSnapshotModeActive() {
  return !!(state.marketSnapshot && state.marketSnapshot.active);
}

function updateMarketSnapshotUI() {
  const panel = document.getElementById('marketSnapshotRadiusPanel');
  const button = document.getElementById('marketSnapshotToggle');
  const hint = document.getElementById('marketSnapshotHint');
  const active = marketSnapshotModeActive();
  if (panel) {
    panel.classList.toggle('active', active);
    panel.querySelectorAll('.market-snapshot-radius').forEach(btn => {
      btn.classList.toggle('active', active && Number(btn.dataset.radius) === Number(state.marketSnapshot.radiusMiles));
    });
  }
  if (button) button.textContent = active ? 'Cancel Market Preview' : 'Market Preview';
  if (hint) {
    hint.textContent = active
      ? (state.marketSnapshot.radiusMiles ? `Radius selected: ${marketSnapshotRadiusLabel(state.marketSnapshot.radiusMiles)}. Click a point on the map.` : 'Choose a radius, then click a point on the map.')
      : 'Click Market Preview to begin.';
  }
  document.body.classList.toggle('snapshot-mode', active && !!state.marketSnapshot.radiusMiles);
}

function setMarketSnapshotMode(active, radiusMiles = null) {
  if (active && state.directions.active) endDirections();
  state.marketSnapshot = state.marketSnapshot || { active: false, radiusMiles: null, awaitingPoint: false, busy: false, pendingCenter: null, radiusLayer: null, radiusCircle: null, promptMarker: null, promptEl: null };
  const previousRadius = state.marketSnapshot.radiusMiles;
  state.marketSnapshot.active = !!active;
  state.marketSnapshot.awaitingPoint = !!active;
  state.marketSnapshot.radiusMiles = active ? (radiusMiles == null ? state.marketSnapshot.radiusMiles : Number(radiusMiles)) : null;
  state.marketSnapshot.busy = false;
  if (!active || (previousRadius != null && state.marketSnapshot.radiusMiles !== previousRadius)) {
    clearRadiusPromptOverlay('snapshot');
  }
  updateMarketSnapshotUI();
}

function resetMarketSnapshotMode() {
  state.marketSnapshot = state.marketSnapshot || { active: false, radiusMiles: null, awaitingPoint: false, busy: false, pendingCenter: null, radiusLayer: null, radiusCircle: null, promptMarker: null, promptEl: null };
  clearRadiusPromptOverlay('snapshot');
  state.marketSnapshot.active = false;
  state.marketSnapshot.awaitingPoint = false;
  state.marketSnapshot.radiusMiles = null;
  state.marketSnapshot.busy = false;
  updateMarketSnapshotUI();
}

function marketSnapshotFeatureLatLng(feature) {
  if (!feature) return null;
  const p = feature.properties || {};
  const lat = Number(p.CentroidLat ?? p.CenterLat ?? p.Latitude ?? p.lat);
  const lon = Number(p.CentroidLon ?? p.CenterLon ?? p.Longitude ?? p.lng);
  if (Number.isFinite(lat) && Number.isFinite(lon)) return L.latLng(lat, lon);
  const geometry = feature.geometry || {};
  const coords = geometry.coordinates;
  if (!geometry.type || !Array.isArray(coords)) return null;
  if (geometry.type === 'Point') {
    if (coords.length < 2) return null;
    return L.latLng(Number(coords[1]), Number(coords[0]));
  }
  const pts = [];
  (function collect(value) {
    if (!Array.isArray(value)) return;
    if (value.length >= 2 && typeof value[0] === 'number' && typeof value[1] === 'number') {
      pts.push(value);
      return;
    }
    value.forEach(collect);
  })(coords);
  if (!pts.length) return null;
  let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
  pts.forEach(([x, y]) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    minLon = Math.min(minLon, x); maxLon = Math.max(maxLon, x);
    minLat = Math.min(minLat, y); maxLat = Math.max(maxLat, y);
  });
  if (!Number.isFinite(minLon) || !Number.isFinite(minLat)) return null;
  return L.latLng((minLat + maxLat) / 2, (minLon + maxLon) / 2);
}

function marketSnapshotDistanceMiles(feature, centerLatLng) {
  const latLng = marketSnapshotFeatureLatLng(feature);
  if (!latLng || !centerLatLng) return null;
  return centerLatLng.distanceTo(latLng) / 1609.344;
}

function featuresWithinRadius(features, centerLatLng, radiusMiles) {
  return (features || [])
    .map(feature => ({ feature, distance: marketSnapshotDistanceMiles(feature, centerLatLng) }))
    .filter(entry => Number.isFinite(entry.distance) && entry.distance <= radiusMiles)
    .sort((a, b) => a.distance - b.distance);
}

function renderSnapshotMetric(label, value, sublabel = '') {
  return `<div class="snapshot-metric"><span>${escapeHtml(label)}</span><b>${escapeHtml(value)}</b>${sublabel ? `<small>${escapeHtml(sublabel)}</small>` : ''}</div>`;
}

function renderSnapshotTable(headers, rows, emptyHtml) {
  const cols = `repeat(${Math.max(1, headers.length)}, minmax(0, 1fr))`;
  const head = `<div class="snapshot-table-row snapshot-table-head" style="--snapshot-cols:${cols}">${headers.map(h => `<div>${escapeHtml(h)}</div>`).join('')}</div>`;
  const body = Array.isArray(rows) ? rows.join('') : String(rows || '');
  if (!body) return emptyHtml;
  return `<div class="snapshot-table" style="--snapshot-cols:${cols}">${head}${body}</div>`;
}

function quickviewSignedValueHtml(value, kind = 'int') {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  if (!num) return `<span class="quickview-neutral">${escapeHtml(quickviewStatValue(num, kind))}</span>`;
  const abs = Math.min(Math.abs(num), kind === 'pct' ? 150 : 500);
  const intensity = kind === 'pct' ? Math.max(32, 58 - (abs / 150) * 22) : Math.max(30, 56 - (abs / 500) * 20);
  const color = num > 0 ? `hsl(142 68% ${intensity}%)` : `hsl(0 72% ${intensity}%)`;
  const cls = num > 0 ? 'quickview-positive' : 'quickview-negative';
  return `<span class="${cls}" style="color:${color};font-weight:900;">${escapeHtml(quickviewStatValue(num, kind))}</span>`;
}

function formatBuilderTierLabel(feature) {
  const tierKey = builderTierForFeature(feature);
  if (!tierKey) return '—';
  return (state.builderTierConfig[tierKey] || {}).label || tierKey;
}


function openMarketSnapshotModal(title, subtitle, bodyHtml) {
  const overlay = document.getElementById('marketSnapshotModal');
  const titleEl = document.getElementById('marketSnapshotModalTitle');
  const subtitleEl = document.getElementById('marketSnapshotModalSubtitle');
  const bodyEl = document.getElementById('marketSnapshotModalBody');
  if (!overlay || !titleEl || !subtitleEl || !bodyEl) return false;
  titleEl.textContent = title || 'Market Preview';
  subtitleEl.textContent = subtitle || '';
  bodyEl.innerHTML = bodyHtml || '<div class="snapshot-loading">Loading Market Preview...</div>';
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');
  return true;
}

function closeMarketSnapshotModal() {
  const overlay = document.getElementById('marketSnapshotModal');
  if (!overlay) return;
  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden', 'true');
}

function radiusModeState(mode) { return mode === 'quickview' ? state.marketQuickview : state.marketSnapshot; }
function radiusPromptLabel(mode) { return mode === 'quickview' ? 'See Market Quickview?' : 'Open Market Preview?'; }
function radiusPromptButtonClass(mode) { return mode === 'quickview' ? 'radius-prompt-yes quickview' : 'radius-prompt-yes snapshot'; }

function clearRadiusPromptOverlay(mode) {
  const s = radiusModeState(mode);
  if (!s) return;
  if (s.radiusLayer && typeof s.radiusLayer.remove === 'function') s.radiusLayer.remove();
  s.radiusLayer = null;
  s.radiusCircle = null;
  if (s.promptEl && s.promptEl.parentNode) s.promptEl.parentNode.removeChild(s.promptEl);
  s.promptEl = null;
  s.promptMarker = null;
  s.pendingCenter = null;
}

function buildRadiusPromptOverlay(mode) {
  const el = document.createElement('div');
  el.className = `market-preview-map-prompt ${mode}`;
  el.innerHTML = `
    <div class="radius-prompt-card ${mode === 'quickview' ? 'radius-prompt-card-quickview' : 'radius-prompt-card-snapshot'}">
      <div class="radius-prompt-title">${escapeHtml(radiusPromptLabel(mode))}</div>
      <div class="radius-prompt-actions">
        <button type="button" class="${radiusPromptButtonClass(mode)}">${escapeHtml(mode === 'quickview' ? 'Open Quickview' : 'Open Preview')}</button>
        <button type="button" class="radius-prompt-no">No</button>
      </div>
    </div>`;
  return el;
}

function positionMarketPreviewPrompt(s) {
  if (!s?.promptEl || !s.pendingCenter || !state.map) return;
  const mapEl = state.map.getContainer();
  const pt = state.map.latLngToContainerPoint(s.pendingCenter);
  const w = s.promptEl.offsetWidth || 280;
  const h = s.promptEl.offsetHeight || 105;
  let x = pt.x - w / 2;
  let y = pt.y - h - 18;
  x = Math.max(8, Math.min(x, mapEl.clientWidth - w - 8));
  y = Math.max(8, Math.min(y, mapEl.clientHeight - h - 8));
  s.promptEl.style.left = `${x}px`;
  s.promptEl.style.top = `${y}px`;
}

function showRadiusPrompt(mode, centerLatLng, radiusMiles) {
  const s = radiusModeState(mode);
  if (!s || !state.map) return;
  clearRadiusPromptOverlay(mode);
  s.pendingCenter = centerLatLng instanceof L.LatLng ? centerLatLng : L.latLng(centerLatLng.lat, centerLatLng.lng);
  s.radiusMiles = Number(radiusMiles);
  s.awaitingPoint = false;
  s.busy = false;
  const layer = L.layerGroup().addTo(state.map);
  s.radiusLayer = layer;
  const circleColor = mode === 'quickview' ? '#2563eb' : '#f59e0b';
  const fillColor = mode === 'quickview' ? '#93c5fd' : '#fde68a';
  s.radiusCircle = L.circle(s.pendingCenter, {
    radius: Number(radiusMiles) * 1609.344,
    color: circleColor,
    weight: 2.5,
    fillColor,
    fillOpacity: 0.08,
    dashArray: '6 6',
    interactive: false
  }).addTo(layer);

  const prompt = buildRadiusPromptOverlay(mode);
  s.promptEl = prompt;
  state.map.getContainer().appendChild(prompt);
  prompt.querySelector('.radius-prompt-yes')?.addEventListener('click', (event) => {
    event.preventDefault(); event.stopPropagation(); L.DomEvent.stop(event);
    openRadiusPromptReport(mode);
  });
  prompt.querySelector('.radius-prompt-no')?.addEventListener('click', (event) => {
    event.preventDefault(); event.stopPropagation(); L.DomEvent.stop(event);
    cancelRadiusPrompt(mode);
  });
  positionMarketPreviewPrompt(s);
  state.map.once('moveend', () => positionMarketPreviewPrompt(s));
  const bounds = s.radiusCircle.getBounds();
  if (bounds.isValid()) state.map.fitBounds(bounds, { padding: [50, 50], animate: true });
  requestAnimationFrame(() => positionMarketPreviewPrompt(s));
}

function openRadiusPromptReport(mode) {
  if (mode === 'quickview') openMarketQuickviewReportFromPrompt();
  else openMarketSnapshotReportFromPrompt();
}

function cancelRadiusPrompt(mode) {
  if (mode === 'quickview') resetMarketQuickviewMode();
  else resetMarketSnapshotMode();
}

function handleMarketSnapshotPoint(latlng) {
  if (!marketSnapshotModeActive() || !state.marketSnapshot.radiusMiles) return;
  const center = latlng instanceof L.LatLng ? latlng : L.latLng(latlng.lat, latlng.lng);
  showRadiusPrompt('snapshot', center, state.marketSnapshot.radiusMiles);
}

function quickviewSelectedSubmarket() {
  const select = document.getElementById('marketQuickviewSelect');
  const value = String(select?.value || state.marketQuickview?.submarket || MARKET_QUICKVIEW_DEFAULT_SUBMARKET);
  state.marketQuickview = state.marketQuickview || { active: false, loaded: false, data: null, submarket: MARKET_QUICKVIEW_DEFAULT_SUBMARKET };
  state.marketQuickview.submarket = value || MARKET_QUICKVIEW_DEFAULT_SUBMARKET;
  return state.marketQuickview.submarket;
}

function quickviewDataForSubmarket(submarketName) {
  const data = state.marketQuickview && state.marketQuickview.data;
  if (!data) return null;
  if (!submarketName) return data;
  if (data.submarket && normalizeSubmarketName(data.submarket) === normalizeSubmarketName(submarketName)) return data;
  if (data.metadata && data.metadata.submarket && normalizeSubmarketName(data.metadata.submarket) === normalizeSubmarketName(submarketName)) return data;
  return data.submarket ? data : data;
}

function openMarketQuickviewModal(title, subtitle, bodyHtml) {
  const overlay = document.getElementById('marketQuickviewModal');
  const titleEl = document.getElementById('marketQuickviewModalTitle');
  const subtitleEl = document.getElementById('marketQuickviewModalSubtitle');
  const bodyEl = document.getElementById('marketQuickviewModalBody');
  if (!overlay || !titleEl || !subtitleEl || !bodyEl) return;
  titleEl.textContent = title || 'Market Quickview';
  subtitleEl.textContent = subtitle || '';
  bodyEl.innerHTML = bodyHtml || '';
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeMarketQuickviewModal() {
  const overlay = document.getElementById('marketQuickviewModal');
  if (!overlay) return;
  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden', 'true');
}

function quickviewRowsFromBlocks(blocks, sortKey, limit = null) {
  return [...(blocks || [])]
    .sort((a, b) => Number(b?.[sortKey] || 0) - Number(a?.[sortKey] || 0))
    .slice(0, limit || blocks.length);
}

function quickviewStatValue(v, kind = 'number') {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return 'N/A';
  if (kind === 'money') return fmtMoney(v);
  if (kind === 'pct') return fmtPct(v);
  if (kind === 'one') return fmtOne(v);
  if (kind === 'int') return Number(v).toLocaleString();
  return Number(v).toLocaleString();
}


function buildMarketQuickviewHtml(data) {
  const meta = data?.metadata || {};
  const blocks = Array.isArray(data?.blocks) ? data.blocks : [];
  const submarketName = meta.submarket || state.marketQuickview.submarket || MARKET_QUICKVIEW_DEFAULT_SUBMARKET;
  const demo = demoForSubmarket(submarketName) || null;
  const currentDemo = demo?.current || {};
  const priorDemo = demo?.prior || {};
  const forecastDemo = demo?.forecast_5yr || {};
  const incomeBands = meta.income_bands || {};
  const incomeBand2024 = Array.isArray(incomeBands['2024']) ? incomeBands['2024'] : [];
  const incomeBand2029 = Array.isArray(incomeBands['2029']) ? incomeBands['2029'] : [];
  const incomeBand2029Map = new Map(incomeBand2029.map(b => [String(b.label || ''), b]));
  const consumerSegments = Array.isArray(meta.consumer_segments) ? meta.consumer_segments : [];
  const totalBlocks = Number(meta.uploaded_blocks || blocks.length || 0);
  const usableBlocks = Number(meta.usable_blocks || blocks.length || 0);
  const anomalousBlocks = Number(meta.anomalous_blocks || 0);
  const coveragePct = totalBlocks ? (usableBlocks / totalBlocks) * 100 : 0;

  const popRows = quickviewRowsFromBlocks(blocks, 'population_2024', 10);
  const incomeRows = quickviewRowsFromBlocks(blocks, 'median_household_income', 10);

  const blockRows = [...blocks]
    .sort((a, b) => Number(b.population_2024 || 0) - Number(a.population_2024 || 0))
    .map(b => `<div class="snapshot-table-row"><div><b>${escapeHtml(String(b.block).padStart(3, '0'))}</b><small>${escapeHtml(String(b.data_status || 'usable'))}</small></div><div>${escapeHtml(quickviewStatValue(b.population_2024, 'int'))}</div><div>${escapeHtml(quickviewStatValue(b.households_2024, 'int'))}</div><div>${escapeHtml(quickviewStatValue(b.median_household_income, 'money'))}</div><div>${escapeHtml(quickviewStatValue(b.mean_household_income, 'money'))}</div><div>${escapeHtml(quickviewStatValue(b.median_age_2024, 'one'))}</div><div>${escapeHtml(quickviewStatValue(b.median_home_value_2024, 'money'))}</div><div>${escapeHtml(quickviewStatValue(b.average_household_size_2024, 'one'))}</div></div>`);

  const popTopRows = popRows.map(b => `<div class="snapshot-table-row"><div><b>${escapeHtml(String(b.block).padStart(3, '0'))}</b></div><div>${escapeHtml(quickviewStatValue(b.population_2024, 'int'))}</div><div>${escapeHtml(quickviewStatValue(b.households_2024, 'int'))}</div><div>${escapeHtml(quickviewStatValue(b.median_household_income, 'money'))}</div></div>`);
  const incomeTopRows = incomeRows.map(b => `<div class="snapshot-table-row"><div><b>${escapeHtml(String(b.block).padStart(3, '0'))}</b></div><div>${escapeHtml(quickviewStatValue(b.median_household_income, 'money'))}</div><div>${escapeHtml(quickviewStatValue(b.mean_household_income, 'money'))}</div><div>${escapeHtml(quickviewStatValue(b.households_2024, 'int'))}</div></div>`);

  const legacyIncomeBandRank = label => incomeBandLowerBound(label);
  const incomeBandRows = (yearBands, showChange = false) => [...(yearBands || [])].sort((a, b) => legacyIncomeBandRank(a.label) - legacyIncomeBandRank(b.label)).map(b => {
    const future = incomeBand2029Map.get(String(b.label || '')) || {};
    const total2024 = (yearBands || []).reduce((sum, row) => sum + Number(row.households || 0), 0) || null;
    const total2029 = Array.from(incomeBand2029Map.values()).reduce((sum, row) => sum + Number(row.households || 0), 0) || null;
    const pct2024 = total2024 ? (Number(b.households || 0) / total2024) * 100 : null;
    const pct2029 = total2029 ? (Number(future.households || 0) / total2029) * 100 : null;
    return `
    <div class="snapshot-table-row">
      <div><b>${escapeHtml(String(b.label || 'Band'))}</b></div>
      <div>${escapeHtml(quickviewStatValue(b.households, 'int'))}</div>
      <div>${escapeHtml(quickviewStatValue(pct2024, 'pct'))}</div>
      ${showChange ? `<div>${escapeHtml(quickviewStatValue(future.households, 'int'))}</div><div>${escapeHtml(quickviewStatValue(pct2029, 'pct'))}</div><div>${quickviewSignedValueHtml(b.change_from_2024, 'int')}</div><div>${quickviewSignedValueHtml(b.change_from_2024_pct, 'pct')}</div>` : ''}
    </div>`;
  }).join('');

  const segmentRows = consumerSegments.slice(0, 12).map(seg => `<div class="snapshot-table-row"><div><b>${escapeHtml(String(seg.name || 'Segment'))}</b></div><div>${escapeHtml(quickviewStatValue(seg.households, 'int'))}</div><div>${escapeHtml(quickviewStatValue(seg.pct_of_households, 'pct'))}</div></div>`).join('');

  const ageUnder19Pct = meta.population_2024 ? (Number(meta.population_under_19_2024 || 0) / Number(meta.population_2024 || 1)) * 100 : null;
  const age20_64Pct = meta.population_2024 ? (Number(meta.population_20_64_2024 || 0) / Number(meta.population_2024 || 1)) * 100 : null;
  const age65PlusPct = meta.population_2024 ? (Number(meta.population_65_plus_2024 || 0) / Number(meta.population_2024 || 1)) * 100 : null;

  const hh1Pct = meta.households_2024 ? (Number(meta.one_person_households_2024 || 0) / Number(meta.households_2024 || 1)) * 100 : null;
  const hh2Pct = meta.households_2024 ? (Number(meta.two_person_households_2024 || 0) / Number(meta.households_2024 || 1)) * 100 : null;
  const hh3Plus = Number(meta.three_person_households_2024 || 0) + Number(meta.four_person_households_2024 || 0) + Number(meta.five_plus_person_households_2024 || 0);
  const hh3PlusPct = meta.households_2024 ? (hh3Plus / Number(meta.households_2024 || 1)) * 100 : null;

  const growthNote = Number.isFinite(Number(meta.population_growth_2024_2029)) && Number(meta.population_growth_2024_2029) < 0
    ? 'Population is projected to decline slightly in the current pilot dataset.'
    : 'Population is projected to grow in the current pilot dataset.';

  const hasEmploymentData = false;
  const hasRaceEthnicityData = false;
  const pilotNotes = meta.pilot_data_notes || 'Pilot data is being expanded section by section.';

  return `
    <div class="snapshot-intro">
      <div class="snapshot-ribbon">Market Quickview</div>
      <div class="snapshot-center">${escapeHtml(submarketName)} Pilot</div>
      <div class="snapshot-note">Built from the pilot block datasets. This does not change the existing SCOPE demographics layer.</div>
    </div>

    <details class="quickview-details" open>
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Income</h4><span>Median and mean household income</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-metric-grid">
          ${renderSnapshotMetric('Median Income', quickviewStatValue(meta.median_household_income, 'money'))}
          ${renderSnapshotMetric('Mean Income', quickviewStatValue(meta.mean_household_income, 'money'))}
          ${renderSnapshotMetric('Prior Median', quickviewStatValue(priorDemo.median_household_income, 'money'))}
          ${renderSnapshotMetric('Forecast Median', quickviewStatValue(forecastDemo.median_household_income, 'money'))}
          ${renderSnapshotMetric('Prior Mean', quickviewStatValue(priorDemo.mean_household_income, 'money'))}
          ${renderSnapshotMetric('Forecast HH Growth', quickviewStatValue(forecastDemo.household_growth_next_5yr_pct, 'pct'))}
        </div>
        <div class="snapshot-subnote">Household income bands below are aggregated from the block ZIP exports; 2029 is the current growth proxy in the pilot data.</div>
        <div style="margin-top:12px;">
          ${renderSnapshotTable(['Income Band', '2024 HH', '2024 %', '2029 HH', '2029 %', 'Change', 'Δ %'], incomeBandRows(incomeBand2024, true), '<div class="snapshot-empty">No income-band data is available for the selected blocks.</div>')}
        </div>
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Population Growth & Households</h4><span>${quickviewStatValue(meta.population_2024, 'int')} people</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-metric-grid">
          ${renderSnapshotMetric('Population', quickviewStatValue(meta.population_2024, 'int'))}
          ${renderSnapshotMetric('Households', quickviewStatValue(meta.households_2024, 'int'))}
          ${renderSnapshotMetric('Population Growth', quickviewStatValue(meta.population_growth_2024_2029, 'pct'))}
          ${renderSnapshotMetric('Household Growth', quickviewStatValue(meta.households_growth_2024_2029, 'pct'))}
          ${renderSnapshotMetric('Median Age', quickviewStatValue(meta.median_age_2024, 'one'))}
          ${renderSnapshotMetric('Avg HH Size', quickviewStatValue(meta.average_household_size_2024, 'one'))}
        </div>
        <div class="snapshot-metric-grid four-up">
          ${renderSnapshotMetric('Under 19', quickviewStatValue(meta.population_under_19_2024, 'int'), quickviewStatValue(ageUnder19Pct, 'pct'))}
          ${renderSnapshotMetric('20 to 64', quickviewStatValue(meta.population_20_64_2024, 'int'), quickviewStatValue(age20_64Pct, 'pct'))}
          ${renderSnapshotMetric('65 Plus', quickviewStatValue(meta.population_65_plus_2024, 'int'), quickviewStatValue(age65PlusPct, 'pct'))}
          ${renderSnapshotMetric('Coverage', `${coveragePct.toFixed(1)}%`)}
        </div>
        <div class="snapshot-metric-grid four-up">
          ${renderSnapshotMetric('1 Person HH', quickviewStatValue(meta.one_person_households_2024, 'int'), quickviewStatValue(hh1Pct, 'pct'))}
          ${renderSnapshotMetric('2 Person HH', quickviewStatValue(meta.two_person_households_2024, 'int'), quickviewStatValue(hh2Pct, 'pct'))}
          ${renderSnapshotMetric('3+ Person HH', quickviewStatValue(hh3Plus, 'int'), quickviewStatValue(hh3PlusPct, 'pct'))}
          ${renderSnapshotMetric('Coverage Note', 'Pilot only')}
        </div>
        <div class="snapshot-subnote">${escapeHtml(growthNote)}</div>
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Consumer Segments</h4><span>Top household profiles</span></div>
      </summary>
      <div class="quickview-body">
        ${renderSnapshotTable(['Segment', 'Households', 'Share'], segmentRows, '<div class="snapshot-empty">No consumer-segment data is available for the selected blocks.</div>')}
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Education Level</h4><span>${fmtPct(currentDemo.bachelors_plus_pct)} bachelor&apos;s+</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-metric-grid">
          ${renderSnapshotMetric('Bachelor\'s+', quickviewStatValue(currentDemo.bachelors_plus_pct, 'pct'), quickviewStatValue(currentDemo.bachelors_plus_count, 'int'))}
          ${renderSnapshotMetric('Owner Occupancy', quickviewStatValue(currentDemo.owner_occupancy_pct, 'pct'), quickviewStatValue(currentDemo.owner_occupied_units, 'int'))}
          ${renderSnapshotMetric('Renter Occupancy', quickviewStatValue(currentDemo.renter_occupancy_pct, 'pct'), quickviewStatValue(currentDemo.renter_occupied_units, 'int'))}
          ${renderSnapshotMetric('Population 25+', quickviewStatValue(currentDemo.population_25_plus, 'int'))}
          ${renderSnapshotMetric('Prior Bachelor\'s+', quickviewStatValue(priorDemo.bachelors_plus_pct, 'pct'))}
          ${renderSnapshotMetric('Forecast Bachelor\'s+', quickviewStatValue(forecastDemo.bachelors_plus_pct, 'pct'))}
        </div>
        <div class="snapshot-subnote">Education detail is drawn from the submarket-level model because the pilot block ZIP exports do not yet carry full education tables.</div>
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Employment / Occupation</h4><span>Awaiting source table</span></div>
      </summary>
      <div class="quickview-body">
        ${hasEmploymentData ? '<div class="snapshot-empty">Employment data available.</div>' : '<div class="snapshot-empty">Employment / occupation tables are not present in the current pilot ZIP exports yet. Add those source tables and this section will populate automatically.</div>'}
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Race / Ethnicity</h4><span>Awaiting source table</span></div>
      </summary>
      <div class="quickview-body">
        ${hasRaceEthnicityData ? '<div class="snapshot-empty">Race / ethnicity data available.</div>' : '<div class="snapshot-empty">Race / ethnicity tables are not present in the current pilot ZIP exports yet. Add those source tables and this section will populate automatically.</div>'}
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Top Blocks by Population</h4><span>${Math.min(10, blocks.length).toLocaleString()} blocks</span></div>
      </summary>
      <div class="quickview-body">
        ${renderSnapshotTable(['Block', 'Population', 'Households', 'Median Income'], popTopRows, '<div class="snapshot-empty">No block data available.</div>')}
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Top Blocks by Income</h4><span>${Math.min(10, blocks.length).toLocaleString()} blocks</span></div>
      </summary>
      <div class="quickview-body">
        ${renderSnapshotTable(['Block', 'Median Income', 'Mean Income', 'Households'], incomeTopRows, '<div class="snapshot-empty">No block data available.</div>')}
      </div>
    </details>

    <details class="quickview-details" open>
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>All Blocks</h4><span>${blocks.length.toLocaleString()} block rows</span></div>
      </summary>
      <div class="quickview-body">
        ${renderSnapshotTable(['Block', 'Population', 'Households', 'Median Income', 'Mean Income', 'Median Age', 'Home Value', 'Avg HH Size'], blockRows, '<div class="snapshot-empty">No block data available.</div>')}
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Data Quality</h4><span>${coveragePct.toFixed(1)}% coverage</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-metric-grid four-up">
          ${renderSnapshotMetric('Uploaded', String(totalBlocks))}
          ${renderSnapshotMetric('Usable', String(usableBlocks))}
          ${renderSnapshotMetric('Anomalous', String(anomalousBlocks))}
          ${renderSnapshotMetric('Coverage', `${coveragePct.toFixed(1)}%`)}
        </div>
        <div class="snapshot-subnote">${escapeHtml(pilotNotes)}</div>
      </div>
    </details>
  `;
}

async function openMarketQuickview() {

  if (!state.marketQuickview?.loaded || !state.marketQuickview.data) {
    alert('Market Quickview data is not loaded yet.');
    return;
  }
  const submarket = quickviewSelectedSubmarket();
  const data = quickviewDataForSubmarket(submarket);
  const title = 'Market Quickview';
  const subtitle = `${submarket} pilot dataset`;
  openMarketQuickviewModal(title, subtitle, buildMarketQuickviewHtml(data));
}

function openMarketQuickviewReportFromPrompt() {
  const s = state.marketQuickview || {};
  if (!s.pendingCenter || !s.radiusMiles) return;
  void ensureQuickviewDataLoaded();
  const center = s.pendingCenter instanceof L.LatLng ? s.pendingCenter : L.latLng(s.pendingCenter.lat, s.pendingCenter.lng);
  const html = buildMarketQuickviewHtml(center, s.radiusMiles);
  openMarketQuickviewModal('Market Quickview', `${marketQuickviewRadiusLabel(s.radiusMiles)} centered at ${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}`, html);
}
function marketQuickviewRadiusLabel(radiusMiles) {
  return `${radiusMiles} mile${Number(radiusMiles) === 1 ? '' : 's'}`;
}

function marketQuickviewModeActive() {
  return !!(state.marketQuickview && state.marketQuickview.active);
}

function updateMarketQuickviewUI() {
  const panel = document.getElementById('marketQuickviewPanel');
  const button = document.getElementById('marketQuickviewToggle');
  const hint = document.getElementById('marketQuickviewHint');
  const active = marketQuickviewModeActive();
  if (panel) {
    panel.classList.toggle('active', active);
    panel.querySelectorAll('.market-quickview-radius').forEach(btn => {
      btn.classList.toggle('active', active && Number(btn.dataset.radius) === Number(state.marketQuickview.radiusMiles));
    });
  }
  if (button) button.textContent = active ? 'Cancel Market Quickview' : 'Market Quickview';
  if (hint) {
    hint.textContent = active
      ? (state.marketQuickview.radiusMiles ? `Radius selected: ${marketQuickviewRadiusLabel(state.marketQuickview.radiusMiles)}. Click a point on the map.` : 'Choose a radius, then click a point on the map.')
      : 'Click Market Quickview to begin.';
  }
  document.body.classList.toggle('quickview-mode', active && !!state.marketQuickview.radiusMiles);
}

function setMarketQuickviewMode(active, radiusMiles = null) {
  if (active && state.directions.active) endDirections();
  state.marketQuickview = state.marketQuickview || { active: false, loaded: false, data: null, submarket: MARKET_QUICKVIEW_DEFAULT_SUBMARKET, radiusMiles: null, awaitingPoint: false, busy: false, pendingCenter: null, radiusLayer: null, radiusCircle: null, promptMarker: null };
  const prevRadius = state.marketQuickview.radiusMiles;
  state.marketQuickview.active = !!active;
  state.marketQuickview.awaitingPoint = !!active;
  if (radiusMiles !== null && radiusMiles !== undefined) state.marketQuickview.radiusMiles = Number(radiusMiles);
  if (!active) {
    state.marketQuickview.radiusMiles = null;
    state.marketQuickview.awaitingPoint = false;
    state.marketQuickview.busy = false;
    clearRadiusPromptOverlay('quickview');
  } else if (prevRadius !== null && prevRadius !== undefined && state.marketQuickview.radiusMiles !== prevRadius) {
    clearRadiusPromptOverlay('quickview');
  }
  updateMarketQuickviewUI();
}

function resetMarketQuickviewMode() {
  state.marketQuickview = state.marketQuickview || { active: false, loaded: false, data: null, submarket: MARKET_QUICKVIEW_DEFAULT_SUBMARKET, radiusMiles: null, awaitingPoint: false, busy: false, pendingCenter: null, radiusLayer: null, radiusCircle: null, promptMarker: null };
  clearRadiusPromptOverlay('quickview');
  state.marketQuickview.active = false;
  state.marketQuickview.awaitingPoint = false;
  state.marketQuickview.radiusMiles = null;
  state.marketQuickview.busy = false;
  updateMarketQuickviewUI();
}

function quickviewNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function quickviewSumRowMap(target, source, valueKey = '2024') {
  if (!source) return target;
  Object.entries(source).forEach(([label, row]) => {
    const n = quickviewNum(row && row[valueKey]);
    if (!Number.isFinite(n)) return;
    target[label] = (target[label] || 0) + n;
  });
  return target;
}

function quickviewWeightedMedian(pairs) {
  const items = (pairs || [])
    .filter(p => Number.isFinite(Number(p?.value)) && Number.isFinite(Number(p?.weight)) && Number(p.weight) > 0)
    .map(p => ({ value: Number(p.value), weight: Number(p.weight) }))
    .sort((a, b) => a.value - b.value);
  if (!items.length) return null;
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  let running = 0;
  for (const item of items) {
    running += item.weight;
    if (running >= totalWeight / 2) return item.value;
  }
  return items[items.length - 1].value;
}

function quickviewWeightedAverage(pairs) {
  const items = (pairs || []).filter(p => Number.isFinite(Number(p?.value)) && Number.isFinite(Number(p?.weight)) && Number(p.weight) > 0);
  if (!items.length) return null;
  const weighted = items.reduce((sum, item) => sum + Number(item.value) * Number(item.weight), 0);
  const weight = items.reduce((sum, item) => sum + Number(item.weight), 0);
  return weight ? weighted / weight : null;
}

function quickviewRoundPct(n) {
  return Number.isFinite(Number(n)) ? Number(n) : null;
}

function quickviewSortedRows(map, total, limit = null, labelMap = null) {
  return Object.entries(map || {})
    .map(([label, value]) => ({ label, value: Number(value) }))
    .filter(row => Number.isFinite(row.value) && row.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit || undefined)
    .map(row => {
      const label = labelMap && labelMap[row.label] ? labelMap[row.label] : row.label;
      const share = total ? (row.value / total) * 100 : null;
      return { ...row, label, share };
    });
}

function quickviewAggregateBlocks(features) {
  const totals = {
    selectedBlocks: 0,
    usableBlocks: 0,
    anomalousBlocks: 0,
    population_2024: 0,
    population_2029: 0,
    households_2024: 0,
    households_2029: 0,
    owner_occupied_units_2024: 0,
    renter_occupied_units_2024: 0,
    median_home_value_2024: [],
    median_income_2024: [],
    mean_income_2024: [],
    median_age_2024: [],
    avg_hh_size_2024: [],
    under19_2024: 0,
    age20_64_2024: 0,
    age65_plus_2024: 0,
    hh1_2024: 0,
    hh2_2024: 0,
    hh3plus_2024: 0,
    family_2024: 0,
    married_family_2024: 0,
    married_family_with_children_2024: 0,
    married_family_without_children_2024: 0,
    other_family_2024: 0,
    consumerSegments: {},
    employment: {},
    occupation: {},
    education: {},
    raceMix: {},
    ethnicitySplit: {},
    incomeAge: { '2020': {}, '2024': {}, '2029': {} }
  };

  const raceMixLabels = new Set([
    'White alone',
    'Black alone',
    'Black or African American alone',
    'American Indian and Alaska Native alone',
    'Asian alone',
    'Native Hawaiian and OPI alone',
    'Native Hawaiian and Other Pacific Islander alone',
    'Some other race alone',
    'Some Other Race alone',
    'Two or more races alone',
    'Two or More Races Alone'
  ]);

  const ethnicityGroups = {
    Hispanic: {},
    'Not Hispanic': {}
  };

  const validFeatures = (features || []).filter(feature => {
    const p = feature.properties || {};
    return p.data_status !== 'no data' && !p.is_anomalous;
  });

  for (const feature of validFeatures) {
    const p = feature.properties || {};
    totals.selectedBlocks += 1;
    totals.usableBlocks += 1;

    const ds = p.demographic_snapshot || {};
    const pt = p.population_trends || {};
    const ht = p.household_trends || {};
    const inc = p.income_age || {};

    const pop24 = quickviewNum(p.population_2024 ?? ds['Total Population']?.['2024'] ?? pt['Total Population']?.['2024']);
    const pop29 = quickviewNum(p.population_2029 ?? ds['Total Population']?.['2029'] ?? pt['Total Population']?.['2029']);
    const hh24 = quickviewNum(p.households_2024 ?? ds['Households']?.['2024'] ?? ht['Households']?.['2024']);
    const hh29 = quickviewNum(p.households_2029 ?? ds['Households']?.['2029'] ?? ht['Households']?.['2029']);

    totals.population_2024 += pop24 || 0;
    totals.population_2029 += pop29 || 0;
    totals.households_2024 += hh24 || 0;
    totals.households_2029 += hh29 || 0;

    const owner2024 = quickviewNum(ds['Owner Occupied Housing Units']?.['2024'] ?? ht['Owner Occupied Housing Units']?.['2024'] ?? p.owner_occupied_units_2024);
    const renter2024 = quickviewNum(ds['Renter Occupied Housing Units']?.['2024'] ?? ht['Renter Occupied Housing Units']?.['2024'] ?? p.renter_occupied_units_2024);
    totals.owner_occupied_units_2024 += owner2024 || 0;
    totals.renter_occupied_units_2024 += renter2024 || 0;

    const totalAge2024 = quickviewNum(ds['Total Population: Under 19 years']?.['2024']);
    const total20_64_2024 = quickviewNum(ds['Total Population: 20 - 64 years']?.['2024']);
    const total65Plus_2024 = quickviewNum(ds['Total Population: 65 years and over']?.['2024']);
    totals.under19_2024 += totalAge2024 || 0;
    totals.age20_64_2024 += total20_64_2024 || 0;
    totals.age65_plus_2024 += total65Plus_2024 || 0;

    const hh1 = quickviewNum(ht['1 Person Households']?.['2024']);
    const hh2 = quickviewNum(ht['2 Person Households']?.['2024']);
    const hh3 = quickviewNum(ht['3 Person Households']?.['2024']);
    const hh4 = quickviewNum(ht['4 Person Households']?.['2024']);
    const hh5 = quickviewNum(ht['5 Person Households']?.['2024']);
    const hh6 = quickviewNum(ht['6 Person Households']?.['2024']);
    const hh7 = quickviewNum(ht['7+ Person Households']?.['2024']);
    totals.hh1_2024 += hh1 || 0;
    totals.hh2_2024 += hh2 || 0;
    totals.hh3plus_2024 += (hh3 || 0) + (hh4 || 0) + (hh5 || 0) + (hh6 || 0) + (hh7 || 0);
    totals.family_2024 += quickviewNum(ht['Household Type: Family']?.['2024']) || 0;
    totals.married_family_2024 += quickviewNum(ht['Household Type: Married Family']?.['2024']) || 0;
    totals.married_family_with_children_2024 += quickviewNum(ht['Household Type: Married Family With Children']?.['2024']) || 0;
    totals.married_family_without_children_2024 += quickviewNum(ht['Household Type: Married Family Without Children']?.['2024']) || 0;
    totals.other_family_2024 += quickviewNum(ht['Household Type: Other Family']?.['2024']) || 0;

    const medIncome = quickviewNum(p.median_household_income_2024 ?? ds['Household Income: Median']?.['2024'] ?? pt['Household Income: Median']?.['2024']);
    const meanIncome = quickviewNum(p.mean_household_income_2024 ?? ds['Household Income: Average']?.['2024'] ?? ht['Household Income: Average']?.['2024'] ?? pt['Household Income: Average']?.['2024'] ?? ds['Household Income: Mean']?.['2024'] ?? ht['Household Income: Mean']?.['2024'] ?? pt['Household Income: Mean']?.['2024']);
    const medianAge = quickviewNum(p.median_age_2024 ?? ds['Total population: Median age']?.['2024'] ?? pt['Total population: Median Age']?.['2024']);
    const avgHhSize = quickviewNum(p.average_household_size_2024 ?? ht['Average Household Size']?.['2024']);
    const homeValue = quickviewNum(p.median_home_value_2024 ?? ds['Home Value: Median']?.['2024']);
    if (medIncome !== null) totals.median_income_2024.push({ value: medIncome, weight: hh24 || 1 });
    if (meanIncome !== null) totals.mean_income_2024.push({ value: meanIncome, weight: hh24 || 1 });
    if (medianAge !== null) totals.median_age_2024.push({ value: medianAge, weight: pop24 || 1 });
    if (avgHhSize !== null) totals.avg_hh_size_2024.push({ value: avgHhSize, weight: hh24 || 1 });
    if (homeValue !== null) totals.median_home_value_2024.push({ value: homeValue, weight: hh24 || 1 });

    quickviewSumRowMap(totals.consumerSegments, p.consumer_segments || {}, 'households');

    Object.entries(ds).forEach(([label, row]) => {
      if (!label || !label.startsWith('Educational Attainment:')) return;
      totals.education[label.replace('Educational Attainment:', '').trim()] = (totals.education[label.replace('Educational Attainment:', '').trim()] || 0) + (quickviewNum(row?.['2024']) || 0);
    });

    Object.entries(pt).forEach(([label, row]) => {
      if (!label) return;
      if (label.startsWith('Employment Status:')) {
        totals.employment[label.replace('Employment Status:', '').trim()] = (totals.employment[label.replace('Employment Status:', '').trim()] || 0) + (quickviewNum(row?.['2024']) || 0);
      } else if (label.startsWith('Occupation:')) {
        totals.occupation[label.replace('Occupation:', '').trim()] = (totals.occupation[label.replace('Occupation:', '').trim()] || 0) + (quickviewNum(row?.['2024']) || 0);
      } else if (raceMixLabels.has(label)) {
        totals.raceMix[label] = (totals.raceMix[label] || 0) + (quickviewNum(row?.['2024']) || 0);
      } else if (label.startsWith('Hispanic:')) {
        const key = label.replace('Hispanic:', '').trim() || 'Hispanic';
        ethnicityGroups.Hispanic[key] = (ethnicityGroups.Hispanic[key] || 0) + (quickviewNum(row?.['2024']) || 0);
      } else if (label.startsWith('Not Hispanic:')) {
        const key = label.replace('Not Hispanic:', '').trim() || 'Not Hispanic';
        ethnicityGroups['Not Hispanic'][key] = (ethnicityGroups['Not Hispanic'][key] || 0) + (quickviewNum(row?.['2024']) || 0);
      }
    });

    const hasIncomeAgeBands = Object.values(inc || {}).some(bands => bands && typeof bands === 'object' && Object.keys(bands).length);
    if (hasIncomeAgeBands) {
      Object.entries(inc).forEach(([year, bands]) => {
        if (!totals.incomeAge[year]) totals.incomeAge[year] = {};
        Object.entries(bands || {}).forEach(([bandLabel, ages]) => {
          if (!totals.incomeAge[year][bandLabel]) totals.incomeAge[year][bandLabel] = {};
          Object.entries(ages || {}).forEach(([ageLabel, value]) => {
            totals.incomeAge[year][bandLabel][ageLabel] = (totals.incomeAge[year][bandLabel][ageLabel] || 0) + Number(value || 0);
          });
        });
      });
    } else {
      // Newer Quickview exports already carry household-income bands in the
      // demographic snapshot even when the income-by-age parser has no rows.
      // Use those in-memory values immediately rather than showing a false
      // "still loading" state or triggering any secondary request.
      Object.entries(ds).forEach(([label, row]) => {
        const match = String(label || '').match(/^Household income:\s*(.+)$/i);
        if (!match) return;
        const bandLabel = match[1].trim();
        if (!bandLabel || /^(median|average|mean)$/i.test(bandLabel)) return;
        ['2020', '2024', '2029'].forEach(year => {
          const value = quickviewNum(row?.[year]);
          if (value === null) return;
          if (!totals.incomeAge[year]) totals.incomeAge[year] = {};
          if (!totals.incomeAge[year][bandLabel]) totals.incomeAge[year][bandLabel] = {};
          totals.incomeAge[year][bandLabel]['All Ages'] = (totals.incomeAge[year][bandLabel]['All Ages'] || 0) + value;
        });
      });
    }
  }

  totals.anomalousBlocks = (features || []).filter(feature => (feature.properties || {}).is_anomalous).length;

  const educationTotal = Object.values(totals.education).reduce((sum, v) => sum + Number(v || 0), 0) || null;
  const raceTotal = Object.values(totals.raceMix).reduce((sum, v) => sum + Number(v || 0), 0) || null;
  const employmentTotal = Object.values(totals.employment).reduce((sum, v) => sum + Number(v || 0), 0) || null;
  const occupationTotal = Object.values(totals.occupation).reduce((sum, v) => sum + Number(v || 0), 0) || null;
  const consumerTotal = Object.values(totals.consumerSegments).reduce((sum, v) => sum + Number(v || 0), 0) || null;
  const ethnicityTotal = {
    Hispanic: Object.values(ethnicityGroups.Hispanic).reduce((sum, v) => sum + Number(v || 0), 0),
    'Not Hispanic': Object.values(ethnicityGroups['Not Hispanic']).reduce((sum, v) => sum + Number(v || 0), 0)
  };

  const incomeBandOrder = [
    'Less than 25k',
    '25k - 50k',
    '50k - 75k',
    '75k - 100k',
    '100k - 125k',
    '125k - 150k',
    '150k - 200k',
    'Above 200k'
  ];
  const normalizeIncomeBandLabel = label => String(label || '')
    .toLowerCase()
    .replace(/income/g, '')
    .replace(/\$/g, '')
    .replace(/,/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const incomeBandRank = label => incomeBandLowerBound(label);
  const incomeBandRows = year => Object.entries(totals.incomeAge[year] || {})
    .map(([label, ages]) => ({
      label,
      households: Object.values(ages || {}).reduce((sum, v) => sum + Number(v || 0), 0)
    }))
    .sort((a, b) => incomeBandRank(a.label) - incomeBandRank(b.label) || String(a.label).localeCompare(String(b.label)));

  const income2024 = incomeBandRows('2024');
  const income2029 = incomeBandRows('2029');
  const income2029Map = new Map(income2029.map(row => [row.label, row.households]));
  const incomeRows = income2024.map(row => {
    const future = income2029Map.get(row.label) || 0;
    const change = future - row.households;
    const pct = row.households ? (change / row.households) * 100 : null;
    return { ...row, future, change, pct };
  });

  return {
    totals,
    summary: {
      population_2024: totals.population_2024,
      population_2029: totals.population_2029,
      households_2024: totals.households_2024,
      households_2029: totals.households_2029,
      median_household_income: quickviewWeightedMedian(totals.median_income_2024),
      mean_household_income: quickviewWeightedAverage(totals.mean_income_2024),
      median_age: quickviewWeightedAverage(totals.median_age_2024),
      median_home_value: quickviewWeightedMedian(totals.median_home_value_2024),
      avg_household_size: quickviewWeightedAverage(totals.avg_hh_size_2024),
      owner_occupancy_pct: totals.owner_occupied_units_2024 + totals.renter_occupied_units_2024 ? (totals.owner_occupied_units_2024 / (totals.owner_occupied_units_2024 + totals.renter_occupied_units_2024)) * 100 : null,
      renter_occupancy_pct: totals.owner_occupied_units_2024 + totals.renter_occupied_units_2024 ? (totals.renter_occupied_units_2024 / (totals.owner_occupied_units_2024 + totals.renter_occupied_units_2024)) * 100 : null,
      population_growth_2024_2029_pct: totals.population_2024 ? ((totals.population_2029 - totals.population_2024) / totals.population_2024) * 100 : null,
      households_growth_2024_2029_pct: totals.households_2024 ? ((totals.households_2029 - totals.households_2024) / totals.households_2024) * 100 : null,
      under19_pct: totals.population_2024 ? (totals.under19_2024 / totals.population_2024) * 100 : null,
      age20_64_pct: totals.population_2024 ? (totals.age20_64_2024 / totals.population_2024) * 100 : null,
      age65_plus_pct: totals.population_2024 ? (totals.age65_plus_2024 / totals.population_2024) * 100 : null,
      hh1_pct: totals.households_2024 ? (totals.hh1_2024 / totals.households_2024) * 100 : null,
      hh2_pct: totals.households_2024 ? (totals.hh2_2024 / totals.households_2024) * 100 : null,
      hh3plus_pct: totals.households_2024 ? (totals.hh3plus_2024 / totals.households_2024) * 100 : null,
      family_pct: totals.households_2024 ? (totals.family_2024 / totals.households_2024) * 100 : null,
      married_family_pct: totals.households_2024 ? (totals.married_family_2024 / totals.households_2024) * 100 : null,
      married_family_with_children_pct: totals.households_2024 ? (totals.married_family_with_children_2024 / totals.households_2024) * 100 : null,
      married_family_without_children_pct: totals.households_2024 ? (totals.married_family_without_children_2024 / totals.households_2024) * 100 : null,
      other_family_pct: totals.households_2024 ? (totals.other_family_2024 / totals.households_2024) * 100 : null,
      education_total: educationTotal,
      race_total: raceTotal,
      employment_total: employmentTotal,
      occupation_total: occupationTotal,
      consumer_total: consumerTotal,
      ethnicity_total: ethnicityTotal
    },
    consumerSegments: quickviewSortedRows(totals.consumerSegments, consumerTotal, 12),
    educationRows: quickviewSortedRows(totals.education, educationTotal, 10),
    employmentRows: quickviewSortedRows(totals.employment, employmentTotal, 10),
    occupationRows: quickviewSortedRows(totals.occupation, occupationTotal, 12),
    raceRows: quickviewSortedRows(totals.raceMix, raceTotal, 8),
    ethnicityRows: [
      { label: 'Hispanic', value: ethnicityTotal.Hispanic, share: totals.population_2024 ? (ethnicityTotal.Hispanic / totals.population_2024) * 100 : null },
      { label: 'Not Hispanic', value: ethnicityTotal['Not Hispanic'], share: totals.population_2024 ? (ethnicityTotal['Not Hispanic'] / totals.population_2024) * 100 : null }
    ],
    incomeRows,
    blocksInRadius: (features || []).length,
    usableBlocksInRadius: validFeatures.length,
    anomalousBlocksInRadius: totals.anomalousBlocks
  };
}

function buildMarketQuickviewHtml(centerLatLng, radiusMiles, includeIntro = true) {
  const radiusLabel = marketQuickviewRadiusLabel(radiusMiles);
  const quickviewLoaded = !!state.quickviewBlocksLoaded;
  const selectedBlocks = featuresWithinRadius(state.quickviewBlocks || [], centerLatLng, radiusMiles);
  const summaryData = quickviewAggregateBlocks(selectedBlocks.map(entry => entry.feature));
  const s = summaryData.summary;
  const selectedCount = summaryData.blocksInRadius;
  const usableCount = summaryData.usableBlocksInRadius;
  const anomalousCount = summaryData.anomalousBlocksInRadius;
  const coveragePct = selectedCount ? (usableCount / selectedCount) * 100 : 0;
  const selectedNote = quickviewLoaded
    ? (selectedCount ? `${selectedCount.toLocaleString()} analysis blocks inside the radius` : 'No quickview blocks found in this radius.')
    : 'Quickview data is still loading.';

  const totalIncome2024 = Number(s.households_2024 || 0) || null;
  const totalIncome2029 = Number(s.households_2029 || 0) || null;
  const incomeRowsHtml = quickviewLoaded ? summaryData.incomeRows.map(row => {
    const pct2024 = totalIncome2024 ? (Number(row.households || 0) / totalIncome2024) * 100 : null;
    const pct2029 = totalIncome2029 ? (Number(row.future || 0) / totalIncome2029) * 100 : null;
    return `
    <div class="snapshot-table-row">
      <div><b>${escapeHtml(row.label)}</b></div>
      <div>${escapeHtml(quickviewStatValue(row.households, 'int'))}</div>
      <div>${escapeHtml(quickviewStatValue(pct2024, 'pct'))}</div>
      <div>${escapeHtml(quickviewStatValue(row.future, 'int'))}</div>
      <div>${escapeHtml(quickviewStatValue(pct2029, 'pct'))}</div>
      <div>${quickviewSignedValueHtml(row.change, 'int')}</div>
      <div>${quickviewSignedValueHtml(row.pct, 'pct')}</div>
    </div>`;
  }).join('') : '';

  const consumerRows = quickviewLoaded ? summaryData.consumerSegments.map(row => `<div class="snapshot-table-row"><div><b>${escapeHtml(row.label)}</b></div><div>${escapeHtml(quickviewStatValue(row.value, 'int'))}</div><div>${escapeHtml(quickviewStatValue(row.share, 'pct'))}</div></div>`).join('') : '';
  const educationRows = quickviewLoaded ? summaryData.educationRows.map(row => `<div class="snapshot-table-row"><div><b>${escapeHtml(row.label)}</b></div><div>${escapeHtml(quickviewStatValue(row.value, 'int'))}</div><div>${escapeHtml(quickviewStatValue(row.share, 'pct'))}</div></div>`).join('') : '';
  const employmentRows = quickviewLoaded ? summaryData.employmentRows.map(row => `<div class="snapshot-table-row"><div><b>${escapeHtml(row.label)}</b></div><div>${escapeHtml(quickviewStatValue(row.value, 'int'))}</div><div>${escapeHtml(quickviewStatValue(row.share, 'pct'))}</div></div>`).join('') : '';
  const occupationRows = quickviewLoaded ? summaryData.occupationRows.map(row => `<div class="snapshot-table-row"><div><b>${escapeHtml(row.label)}</b></div><div>${escapeHtml(quickviewStatValue(row.value, 'int'))}</div><div>${escapeHtml(quickviewStatValue(row.share, 'pct'))}</div></div>`).join('') : '';
  const raceRows = quickviewLoaded ? summaryData.raceRows.map(row => `<div class="snapshot-table-row"><div><b>${escapeHtml(row.label)}</b></div><div>${escapeHtml(quickviewStatValue(row.value, 'int'))}</div><div>${escapeHtml(quickviewStatValue(row.share, 'pct'))}</div></div>`).join('') : '';
  const ethnicityRows = quickviewLoaded ? summaryData.ethnicityRows.map(row => `<div class="snapshot-table-row"><div><b>${escapeHtml(row.label)}</b></div><div>${escapeHtml(quickviewStatValue(row.value, 'int'))}</div><div>${escapeHtml(quickviewStatValue(row.share, 'pct'))}</div></div>`).join('') : '';

  return `
    ${includeIntro ? `<div class="snapshot-intro">
      <div class="snapshot-ribbon">Zonda Demographics Data</div>
      <div class="snapshot-center">Radius center: ${escapeHtml(centerLatLng.lat.toFixed(5))}, ${escapeHtml(centerLatLng.lng.toFixed(5))}</div>
      <div class="snapshot-note">Zonda demographic sections summarize the Market Quickview block datasets intersecting the selected radius.</div>
    </div>` : ''}

    <details class="quickview-details" open>
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Overview</h4><span>${selectedNote}</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-metric-grid">
          ${renderSnapshotMetric('Population', quickviewStatValue(s.population_2024, 'int'))}
          ${renderSnapshotMetric('Households', quickviewStatValue(s.households_2024, 'int'))}
          ${renderSnapshotMetric('Median Income', quickviewStatValue(s.median_household_income, 'money'))}
          ${renderSnapshotMetric('Mean Income', quickviewStatValue(s.mean_household_income, 'money'))}
          ${renderSnapshotMetric('Median Age', quickviewStatValue(s.median_age, 'one'))}
          ${renderSnapshotMetric('Avg HH Size', quickviewStatValue(s.avg_household_size, 'one'))}
        </div>
        <div class="snapshot-metric-grid four-up">
          ${renderSnapshotMetric('Owner Occupancy', quickviewStatValue(s.owner_occupancy_pct, 'pct'))}
          ${renderSnapshotMetric('Renter Occupancy', quickviewStatValue(s.renter_occupancy_pct, 'pct'))}
          ${renderSnapshotMetric('Population Growth', quickviewStatValue(s.population_growth_2024_2029_pct, 'pct'))}
          ${renderSnapshotMetric('Household Growth', quickviewStatValue(s.households_growth_2024_2029_pct, 'pct'))}
        </div>
        <div class="snapshot-metric-grid four-up">
          ${renderSnapshotMetric('Under 19', quickviewStatValue(s.under19_pct, 'pct'))}
          ${renderSnapshotMetric('20 to 64', quickviewStatValue(s.age20_64_pct, 'pct'))}
          ${renderSnapshotMetric('65 Plus', quickviewStatValue(s.age65_plus_pct, 'pct'))}
          ${renderSnapshotMetric('Coverage', `${coveragePct.toFixed(1)}%`)}
        </div>
        <div class="snapshot-metric-grid four-up">
          ${renderSnapshotMetric('1 Person HH', quickviewStatValue(s.hh1_pct, 'pct'))}
          ${renderSnapshotMetric('2 Person HH', quickviewStatValue(s.hh2_pct, 'pct'))}
          ${renderSnapshotMetric('3+ Person HH', quickviewStatValue(s.hh3plus_pct, 'pct'))}
          ${renderSnapshotMetric('Anomalous Blocks', String(anomalousCount))}
        </div>
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Income Bands</h4><span>${selectedCount.toLocaleString()} blocks • 2024 to 2029</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-subnote">Pilot data currently provides 2024 and 2029 snapshots. The table below shows projected household counts by income band for the selected radius.</div>
        ${renderSnapshotTable(['Income Band', '2024 HH', '2024 %', '2029 HH', '2029 %', 'Change', 'Δ %'], incomeRowsHtml, '<div class="snapshot-empty">No income-band data is available for the selected blocks.</div>')}
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Consumer Segments</h4><span>${summaryData.consumerSegments.length.toLocaleString()} segments</span></div>
      </summary>
      <div class="quickview-body">
        ${renderSnapshotTable(['Segment', 'Households', 'Share'], consumerRows, '<div class="snapshot-empty">No consumer-segment data is available for the selected blocks.</div>')}
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Employment / Occupation</h4><span>${summaryData.employmentRows.length.toLocaleString()} employment rows</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-subnote">Employment status and occupation are pulled from the underlying block export tables.</div>
        <div style="margin-top:12px;">${renderSnapshotTable(['Employment Status', 'Count', 'Share'], employmentRows, '<div class="snapshot-empty">No employment data is available for the selected blocks.</div>')}</div>
        <div style="margin-top:12px;">${renderSnapshotTable(['Occupation', 'Count', 'Share'], occupationRows, '<div class="snapshot-empty">No occupation data is available for the selected blocks.</div>')}</div>
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Education Level</h4><span>${quickviewStatValue(s.education_total, 'int')} observations</span></div>
      </summary>
      <div class="quickview-body">
        ${renderSnapshotTable(['Attainment', 'Count', 'Share'], educationRows, '<div class="snapshot-empty">No education data is available for the selected blocks.</div>')}
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Race / Ethnicity</h4><span>${quickviewStatValue(s.race_total, 'int')} race records</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-subnote">Race mix uses the standard race categories; ethnicity is shown separately below.</div>
        <div style="margin-top:12px;">${renderSnapshotTable(['Race', 'Count', 'Share'], raceRows, '<div class="snapshot-empty">No race data is available for the selected blocks.</div>')}</div>
        <div style="margin-top:12px;">${renderSnapshotTable(['Ethnicity', 'Count', 'Share'], ethnicityRows, '<div class="snapshot-empty">No ethnicity data is available for the selected blocks.</div>')}</div>
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Household Structure</h4><span>${quickviewStatValue(s.family_pct, 'pct')} family households</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-metric-grid four-up">
          ${renderSnapshotMetric('Family Households', quickviewStatValue(s.family_pct, 'pct'))}
          ${renderSnapshotMetric('Married Family', quickviewStatValue(s.married_family_pct, 'pct'))}
          ${renderSnapshotMetric('Married w/ Children', quickviewStatValue(s.married_family_with_children_pct, 'pct'))}
          ${renderSnapshotMetric('Married w/o Children', quickviewStatValue(s.married_family_without_children_pct, 'pct'))}
        </div>
        <div class="snapshot-metric-grid four-up">
          ${renderSnapshotMetric('Other Family', quickviewStatValue(s.other_family_pct, 'pct'))}
          ${renderSnapshotMetric('Population 2024', quickviewStatValue(s.population_2024, 'int'))}
          ${renderSnapshotMetric('Population 2029', quickviewStatValue(s.population_2029, 'int'))}
          ${renderSnapshotMetric('Households 2029', quickviewStatValue(s.households_2029, 'int'))}
        </div>
      </div>
    </details>

    <details class="quickview-details">
      <summary>
        <div class="snapshot-section-head quickview-head"><h4>Data Quality</h4><span>${coveragePct.toFixed(1)}% coverage</span></div>
      </summary>
      <div class="quickview-body">
        <div class="snapshot-metric-grid four-up">
          ${renderSnapshotMetric('Blocks in Radius', String(selectedCount))}
          ${renderSnapshotMetric('Usable Blocks', String(usableCount))}
          ${renderSnapshotMetric('Anomalous Blocks', String(anomalousCount))}
          ${renderSnapshotMetric('Coverage', `${coveragePct.toFixed(1)}%`)}
        </div>
        <div class="snapshot-subnote">Quickview uses your pilot block data and hides the underlying block IDs from the report.</div>
      </div>
    </details>
  `;
}

async function ensureQuickviewDataLoaded() {
  if (state.quickviewBlocksLoaded) return;
  try {
    const sources = [
      'data/market_quickview/central_mobile_quickview_blocks.geojson',
      'data/market_quickview/central_baldwin_quickview_blocks.geojson',
      'data/market_quickview/west_baldwin_quickview_blocks.geojson',
      'data/market_quickview/south_mobile_quickview_blocks.geojson',
      'data/market_quickview/north_mobile_quickview_blocks.geojson',
      'data/market_quickview/south_baldwin_quickview_blocks.geojson',
      'data/market_quickview/pensacola_quickview_blocks.geojson',
      'data/market_quickview/cantonment_quickview_blocks.geojson',
      'data/market_quickview/pace_quickview_blocks.geojson',
      'data/market_quickview/milton_quickview_blocks.geojson',
      'data/market_quickview/pensacola_beaches_quickview_blocks.geojson',
      'data/market_quickview/fort_walton_quickview_blocks.geojson',
      'data/market_quickview/crestview_quickview_blocks.geojson',
      'data/market_quickview/laurel_hill_quickview_blocks.geojson',
      'data/market_quickview/walton_bay_beaches_quickview_blocks.geojson',
      'data/market_quickview/freeport_quickview_blocks.geojson',
      'data/market_quickview/defuniak_springs_quickview_blocks.geojson',
      'data/market_quickview/panama_city_quickview_blocks.geojson',
      'data/market_quickview/bay_county_submarket_2_quickview_blocks.geojson',
      'data/market_quickview/marianna_quickview_blocks.geojson'
    ];
    const loaded = await Promise.all(sources.map(src => fetch(src).then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] }))));
    state.quickviewBlocks = loaded.flatMap(fc => fc.features || []);
    state.quickviewBlocksLoaded = state.quickviewBlocks.length > 0;
    state.marketQuickview.loaded = state.quickviewBlocksLoaded;
  } catch (err) {
    console.warn('Quickview blocks not available', err);
  }
}

async function handleMarketQuickviewPoint(latlng) {
  if (!marketQuickviewModeActive() || !state.marketQuickview.radiusMiles) return;
  const center = latlng instanceof L.LatLng ? latlng : L.latLng(latlng.lat, latlng.lng);
  showRadiusPrompt('quickview', center, state.marketQuickview.radiusMiles);
}

function toggleMarketQuickviewMode() {
  if (marketQuickviewModeActive()) {
    resetMarketQuickviewMode();
    return;
  }
  setMarketQuickviewMode(true);
}

function buildMarketSnapshotHtml(centerLatLng, radiusMiles) {
  const radiusLabel = marketSnapshotRadiusLabel(radiusMiles);
  const competition = featuresWithinRadius(state.buildersLoaded ? state.builders : [], centerLatLng, radiusMiles)
    .map(({ feature, distance }) => {
      const p = feature.properties || {};
      const builder = displayBuilderList(p.Builder || primaryBuilderForFeature(feature));
      const tier = formatBuilderTierLabel(feature);
      return {
        feature,
        distance,
        html: `<div class="snapshot-table-row"><div><b>${escapeHtml(p.Subdivision || 'Builder Community')}</b></div><div>${escapeHtml(builder)}</div><div>${escapeHtml(builderRangeText(p.UnitSizeMin, p.UnitSizeMax, 'number'))}</div><div>${escapeHtml(builderRangeText(p.PriceMin, p.PriceMax, 'money'))}</div><div>${escapeHtml(tier)}</div><div>${escapeHtml(fmtDistanceMiles(distance))}</div></div>`
      };
    });
  const competitionRows = competition.map(r => r.html);
  const compStatusCounts = competition.reduce((acc, row) => {
    const s = String(row.feature?.properties?.Status || '').toLowerCase();
    acc.total += 1;
    if (s.includes('active')) acc.active += 1;
    else if (s.includes('future')) acc.future += 1;
    else if (s.includes('built')) acc.builtOut += 1;
    acc.starts += Number(row.feature?.properties?.AnnualStarts || 0);
    acc.remaining += Number(row.feature?.properties?.UnitsRemaining || 0);
    return acc;
  }, { total: 0, active: 0, future: 0, builtOut: 0, starts: 0, remaining: 0 });

  const demographicSource = weightedRowsFromDemographicSource(centerLatLng, radiusMiles);
  const demographicRows = demographicSource.rows.map(row => ({
    feature: row.feature,
    distance: row.distance,
    demo: row.demo,
    weight: row.syntheticWeight || row.overlap || 0
  })).filter(row => row.demo);
  const demographics = demographicRows.length ? aggregateDemographicsWeighted(demographicRows) : null;

  const schools = featuresWithinRadius(state.schoolsLoaded ? state.schools : [], centerLatLng, radiusMiles)
    .map(({ feature, distance }) => ({ feature, distance }));
  const retail = featuresWithinRadius(state.poisLoaded ? state.pois : [], centerLatLng, radiusMiles)
    .map(({ feature, distance }) => ({ feature, distance }))
    .sort((a, b) => {
      const ab = !!a.feature.properties.NationalBrand;
      const bb = !!b.feature.properties.NationalBrand;
      if (ab !== bb) return ab ? -1 : 1;
      return a.distance - b.distance || String(a.feature.properties.Name || '').localeCompare(String(b.feature.properties.Name || ''));
    });
  const lifestyle = featuresWithinRadius(state.lifestyleLoaded ? state.lifestyle : [], centerLatLng, radiusMiles)
    .map(({ feature, distance }) => ({ feature, distance }));

  const schoolRows = schools.map(({ feature, distance }) => {
    const p = feature.properties || {};
    const rating = normalizeGreatSchoolsRating(p.GreatSchoolsRating);
    return `<div class="snapshot-table-row"><div><b>${escapeHtml(p.NAME || 'School')}</b><small>${escapeHtml(p.SubmarketName || '')}</small></div><div>${escapeHtml(p.SchoolType || 'School')}</div><div>${escapeHtml(rating === null ? 'NR' : `${rating}/10`)}</div><div>${escapeHtml(fmtDistanceMiles(distance))}</div></div>`;
  });

  const retailRows = retail.map(({ feature, distance }) => {
    const p = feature.properties || {};
    const brand = p.NationalBrand ? (p.Brand || p.Name || 'National Brand') : (p.Name || p.Brand || 'Retail');
    const label = p.NationalBrand ? 'National Brand' : (p.Category || 'Retail');
    return `<div class="snapshot-table-row"><div><b>${escapeHtml(brand)}</b><small>${escapeHtml(p.SubmarketName || '')}</small></div><div>${escapeHtml(label)}</div><div>${escapeHtml(fmtDistanceMiles(distance))}</div></div>`;
  });

  const lifestyleRows = lifestyle.map(({ feature, distance }) => {
    const p = feature.properties || {};
    return `<div class="snapshot-table-row"><div><b>${escapeHtml(p.Name || lifestyleCategoryLabel(p.LifestyleCategory))}</b><small>${escapeHtml(p.SubmarketName || '')}</small></div><div>${escapeHtml(lifestyleCategoryLabel(p.LifestyleCategory))}</div><div>${escapeHtml(fmtDistanceMiles(distance))}</div></div>`;
  });

  const buildersLoaded = !!state.buildersLoaded;
  const demographicsLoaded = !!state.demographicsBlockGroupsLoaded;
  const schoolsLoaded = !!state.schoolsLoaded;
  const retailLoaded = !!state.poisLoaded;
  const lifestyleLoaded = !!state.lifestyleLoaded;

  const competitionSectionHtml = buildersLoaded
    ? renderSnapshotTable(['Community', 'Builder', 'Sq Ft Range', 'Price Range', 'Tier', 'Distance'], competitionRows, '<div class="snapshot-empty">No builder communities fall inside this radius.</div>')
    : '<div class="snapshot-empty">Builder data is still loading.</div>';
  const demographicsSectionHtml = !demographicsLoaded
    ? '<div class="snapshot-empty">Demographic data is still loading.</div>'
    : (demographics
      ? `<div class="snapshot-metric-grid">
          ${renderSnapshotMetric('Population', fmt(demographics.current.population))}
          ${renderSnapshotMetric('Households', fmt(demographics.current.households))}
          ${renderSnapshotMetric('Median Income', fmtMoney(demographics.current.median_household_income))}
          ${renderSnapshotMetric('Mean Income', state.acsMeanIncomeLoaded ? fmtMoney(demographics.current.mean_household_income) : (state.acsMeanIncomeAttempted ? 'N/A' : 'Loading...'))}
          ${renderSnapshotMetric('Median Age', fmtOne(demographics.current.median_age))}
        </div>
        <div class="snapshot-subnote">${escapeHtml(demographicSource.note)}</div>`
      : `<div class="snapshot-empty">${escapeHtml(demographicSource.note || 'No demographic data is available for this radius.')}</div>`);
  const schoolsSectionHtml = !schoolsLoaded
    ? '<div class="snapshot-empty">Schools are still loading.</div>'
    : renderSnapshotTable(['School', 'Type', 'GreatSchools', 'Distance'], schoolRows, '<div class="snapshot-empty">No schools fall inside this radius.</div>');
  const retailSectionHtml = !retailLoaded
    ? '<div class="snapshot-empty">Retail & dining are still loading.</div>'
    : renderSnapshotTable(['Place', 'Category', 'Distance'], retailRows, '<div class="snapshot-empty">No retail or dining POIs fall inside this radius.</div>');
  const lifestyleSectionHtml = !lifestyleLoaded
    ? '<div class="snapshot-empty">Lifestyle & amenities are still loading.</div>'
    : renderSnapshotTable(['Amenity', 'Category', 'Distance'], lifestyleRows, '<div class="snapshot-empty">No lifestyle or amenity POIs fall inside this radius.</div>');

  return `
    <div class="snapshot-intro">
      <div class="snapshot-ribbon">${escapeHtml(radiusLabel)} Radius</div>
      <div class="snapshot-center">Center point: ${escapeHtml(centerLatLng.lat.toFixed(5))}, ${escapeHtml(centerLatLng.lng.toFixed(5))}</div>
      <div class="snapshot-note">Communities, schools, retail, and amenities are shown by straight-line distance from the clicked point.</div>
    </div>

    <section class="snapshot-section">
      <div class="snapshot-section-head"><h4>Competition</h4><span>${buildersLoaded ? competition.length.toLocaleString() : 'Still loading' } communities</span></div>
      <div class="snapshot-metric-grid">
        ${renderSnapshotMetric('Communities', String(compStatusCounts.total))}
        ${renderSnapshotMetric('Active', String(compStatusCounts.active))}
        ${renderSnapshotMetric('Future', String(compStatusCounts.future))}
        ${renderSnapshotMetric('Built Out', String(compStatusCounts.builtOut))}
        ${renderSnapshotMetric('Annual Starts', String(Math.round(compStatusCounts.starts).toLocaleString()))}
        ${renderSnapshotMetric('Units Remaining', String(Math.round(compStatusCounts.remaining).toLocaleString()))}
      </div>
      ${competitionSectionHtml}
    </section>

    <section class="snapshot-section">
      <div class="snapshot-section-head"><h4>Demographics</h4><span>${demographicsLoaded ? (demographics ? demographicRows.length.toLocaleString() + ' geographies' : 'No data') : 'Still loading'}</span></div>
      ${demographicsSectionHtml}
    </section>

    <section class="snapshot-section">
      <div class="snapshot-section-head"><h4>Schools</h4><span>${schoolsLoaded ? schools.length.toLocaleString() : 'Still loading'} schools</span></div>
      ${schoolsSectionHtml}
    </section>

    <section class="snapshot-section">
      <div class="snapshot-section-head"><h4>Retail & Dining</h4><span>${retailLoaded ? retail.length.toLocaleString() : 'Still loading'} places</span></div>
      ${retailSectionHtml}
    </section>

    <section class="snapshot-section">
      <div class="snapshot-section-head"><h4>Lifestyle & Amenities</h4><span>${lifestyleLoaded ? lifestyle.length.toLocaleString() : 'Still loading'} places</span></div>
      ${lifestyleSectionHtml}
    </section>
  `;
}

function buildMarketPreviewHtml(centerLatLng, radiusMiles) {
  const radiusLabel = marketSnapshotRadiusLabel(radiusMiles);

  // 1) Zonda demographics: preserve the current Quickview block aggregation exactly.
  const zondaHtml = buildMarketQuickviewHtml(centerLatLng, radiusMiles, false);
  const zondaLoaded = !!state.quickviewBlocksLoaded;
  const zondaSelected = featuresWithinRadius(state.quickviewBlocks || [], centerLatLng, radiusMiles);
  const zondaSummary = quickviewAggregateBlocks(zondaSelected.map(entry => entry.feature));

  // 2) ACS demographics: preserve the restored local 17,313-record radius workflow.
  const demographicSource = weightedRowsFromDemographicSource(centerLatLng, radiusMiles);
  const demographicRows = demographicSource.rows.map(row => ({
    feature: row.feature,
    distance: row.distance,
    demo: row.demo,
    weight: row.syntheticWeight || row.overlap || 0
  })).filter(row => row.demo);
  const demographics = demographicRows.length ? aggregateDemographicsWeighted(demographicRows) : null;
  const demographicsLoaded = !!state.demographicsBlockGroupsLoaded;
  const demographicsSectionHtml = !demographicsLoaded
    ? '<div class="snapshot-empty">ACS demographic data is still loading.</div>'
    : (demographics
      ? `<div class="snapshot-metric-grid">
          ${renderSnapshotMetric('Population', fmt(demographics.current.population))}
          ${renderSnapshotMetric('Households', fmt(demographics.current.households))}
          ${renderSnapshotMetric('Median Income', fmtMoney(demographics.current.median_household_income))}
          ${renderSnapshotMetric('Median Age', fmtOne(demographics.current.median_age))}
        </div>
        <div class="snapshot-subnote">${escapeHtml(demographicSource.note)}</div>`
      : `<div class="snapshot-empty">${escapeHtml(demographicSource.note || 'No ACS demographic data is available for this radius.')}</div>`);

  // 3) Schools: preserve Snapshot straight-line radius mechanics.
  const schools = featuresWithinRadius(state.schoolsLoaded ? state.schools : [], centerLatLng, radiusMiles)
    .map(({ feature, distance }) => ({ feature, distance }));
  const schoolRows = schools.map(({ feature, distance }) => {
    const p = feature.properties || {};
    const rating = normalizeGreatSchoolsRating(p.GreatSchoolsRating);
    return `<div class="snapshot-table-row"><div><b>${escapeHtml(p.NAME || 'School')}</b><small>${escapeHtml(p.SubmarketName || '')}</small></div><div>${escapeHtml(p.SchoolType || 'School')}</div><div>${escapeHtml(rating === null ? 'NR' : `${rating}/10`)}</div><div>${escapeHtml(fmtDistanceMiles(distance))}</div></div>`;
  });
  const schoolsLoaded = !!state.schoolsLoaded;
  const schoolsSectionHtml = !schoolsLoaded
    ? '<div class="snapshot-empty">Schools are still loading.</div>'
    : renderSnapshotTable(['School', 'Type', 'GreatSchools', 'Distance'], schoolRows, '<div class="snapshot-empty">No schools fall inside this radius.</div>');

  // 4) Competition: preserve Snapshot builder-radius mechanics and metrics.
  const competition = featuresWithinRadius(state.buildersLoaded ? state.builders : [], centerLatLng, radiusMiles)
    .map(({ feature, distance }) => {
      const p = feature.properties || {};
      const builder = displayBuilderList(p.Builder || primaryBuilderForFeature(feature));
      const tier = formatBuilderTierLabel(feature);
      return {
        feature,
        distance,
        html: `<div class="snapshot-table-row"><div><b>${escapeHtml(p.Subdivision || 'Builder Community')}</b></div><div>${escapeHtml(builder)}</div><div>${escapeHtml(builderRangeText(p.UnitSizeMin, p.UnitSizeMax, 'number'))}</div><div>${escapeHtml(builderRangeText(p.PriceMin, p.PriceMax, 'money'))}</div><div>${escapeHtml(tier)}</div><div>${escapeHtml(fmtDistanceMiles(distance))}</div></div>`
      };
    });
  const competitionRows = competition.map(r => r.html);
  const compStatusCounts = competition.reduce((acc, row) => {
    const s = String(row.feature?.properties?.Status || '').toLowerCase();
    acc.total += 1;
    if (s.includes('active')) acc.active += 1;
    else if (s.includes('future')) acc.future += 1;
    else if (s.includes('built')) acc.builtOut += 1;
    acc.starts += Number(row.feature?.properties?.AnnualStarts || 0);
    acc.remaining += Number(row.feature?.properties?.UnitsRemaining || 0);
    return acc;
  }, { total: 0, active: 0, future: 0, builtOut: 0, starts: 0, remaining: 0 });
  const buildersLoaded = !!state.buildersLoaded;
  const competitionSectionHtml = buildersLoaded
    ? renderSnapshotTable(['Community', 'Builder', 'Sq Ft Range', 'Price Range', 'Tier', 'Distance'], competitionRows, '<div class="snapshot-empty">No builder communities fall inside this radius.</div>')
    : '<div class="snapshot-empty">Builder data is still loading.</div>';

  // 5) Retail & Dining: preserve Snapshot POI radius mechanics and ordering.
  const retail = featuresWithinRadius(state.poisLoaded ? state.pois : [], centerLatLng, radiusMiles)
    .map(({ feature, distance }) => ({ feature, distance }))
    .sort((a, b) => {
      const ab = !!a.feature.properties.NationalBrand;
      const bb = !!b.feature.properties.NationalBrand;
      if (ab !== bb) return ab ? -1 : 1;
      return a.distance - b.distance || String(a.feature.properties.Name || '').localeCompare(String(b.feature.properties.Name || ''));
    });
  const retailRows = retail.map(({ feature, distance }) => {
    const p = feature.properties || {};
    const brand = p.NationalBrand ? (p.Brand || p.Name || 'National Brand') : (p.Name || p.Brand || 'Retail');
    const label = p.NationalBrand ? 'National Brand' : (p.Category || 'Retail');
    return `<div class="snapshot-table-row"><div><b>${escapeHtml(brand)}</b><small>${escapeHtml(p.SubmarketName || '')}</small></div><div>${escapeHtml(label)}</div><div>${escapeHtml(fmtDistanceMiles(distance))}</div></div>`;
  });
  const retailLoaded = !!state.poisLoaded;
  const retailSectionHtml = !retailLoaded
    ? '<div class="snapshot-empty">Retail & dining are still loading.</div>'
    : renderSnapshotTable(['Place', 'Category', 'Distance'], retailRows, '<div class="snapshot-empty">No retail or dining POIs fall inside this radius.</div>');

  // 6) Lifestyle & Amenities: preserve Snapshot amenity-radius mechanics.
  const lifestyle = featuresWithinRadius(state.lifestyleLoaded ? state.lifestyle : [], centerLatLng, radiusMiles)
    .map(({ feature, distance }) => ({ feature, distance }));
  const lifestyleRows = lifestyle.map(({ feature, distance }) => {
    const p = feature.properties || {};
    return `<div class="snapshot-table-row"><div><b>${escapeHtml(p.Name || lifestyleCategoryLabel(p.LifestyleCategory))}</b><small>${escapeHtml(p.SubmarketName || '')}</small></div><div>${escapeHtml(lifestyleCategoryLabel(p.LifestyleCategory))}</div><div>${escapeHtml(fmtDistanceMiles(distance))}</div></div>`;
  });
  const lifestyleLoaded = !!state.lifestyleLoaded;
  const lifestyleSectionHtml = !lifestyleLoaded
    ? '<div class="snapshot-empty">Lifestyle & amenities are still loading.</div>'
    : renderSnapshotTable(['Amenity', 'Category', 'Distance'], lifestyleRows, '<div class="snapshot-empty">No lifestyle or amenity POIs fall inside this radius.</div>');

  return `
    <div class="snapshot-intro">
      <div class="snapshot-ribbon">Market Preview • ${escapeHtml(radiusLabel)} Radius</div>
      <div class="snapshot-center">Center point: ${escapeHtml(centerLatLng.lat.toFixed(5))}, ${escapeHtml(centerLatLng.lng.toFixed(5))}</div>
      <div class="snapshot-note">One radius, two independent demographic sources, plus schools and market context. Zonda and ACS calculations remain separate.</div>
    </div>

    <section class="snapshot-section market-preview-source">
      <div class="snapshot-section-head quickview-head"><h4>Zonda Demographics Data</h4><span>${zondaLoaded ? `${zondaSummary.usableBlocksInRadius.toLocaleString()} usable / ${zondaSummary.blocksInRadius.toLocaleString()} blocks` : 'Still loading'}</span></div>
      <div class="snapshot-subnote">Zonda data uses the existing Market Quickview block aggregation. The detailed demographic sections below are unchanged.</div>
      ${zondaHtml}
    </section>

    <section class="snapshot-section market-preview-source">
      <div class="snapshot-section-head"><h4>ACS Demographics Data</h4><span>${demographicsLoaded ? (demographics ? demographicRows.length.toLocaleString() + ' block groups' : 'No data') : 'Still loading'}</span></div>
      ${demographicsSectionHtml}
    </section>

    <section class="snapshot-section">
      <div class="snapshot-section-head"><h4>Schools</h4><span>${schoolsLoaded ? schools.length.toLocaleString() : 'Still loading'} schools</span></div>
      ${schoolsSectionHtml}
    </section>

    <section class="snapshot-section">
      <div class="snapshot-section-head"><h4>Competition</h4><span>${buildersLoaded ? competition.length.toLocaleString() : 'Still loading'} communities</span></div>
      <div class="snapshot-metric-grid">
        ${renderSnapshotMetric('Communities', String(compStatusCounts.total))}
        ${renderSnapshotMetric('Active', String(compStatusCounts.active))}
        ${renderSnapshotMetric('Future', String(compStatusCounts.future))}
        ${renderSnapshotMetric('Built Out', String(compStatusCounts.builtOut))}
        ${renderSnapshotMetric('Annual Starts', String(Math.round(compStatusCounts.starts).toLocaleString()))}
        ${renderSnapshotMetric('Units Remaining', String(Math.round(compStatusCounts.remaining).toLocaleString()))}
      </div>
      ${competitionSectionHtml}
    </section>

    <section class="snapshot-section">
      <div class="snapshot-section-head"><h4>Retail & Dining</h4><span>${retailLoaded ? retail.length.toLocaleString() : 'Still loading'} places</span></div>
      ${retailSectionHtml}
    </section>

    <section class="snapshot-section">
      <div class="snapshot-section-head"><h4>Lifestyle & Amenities</h4><span>${lifestyleLoaded ? lifestyle.length.toLocaleString() : 'Still loading'} places</span></div>
      ${lifestyleSectionHtml}
    </section>
  `;
}

async function ensureSnapshotDataLoaded() {
  const tasks = [];
  if (!state.buildersLoaded) tasks.push(ensureBuildersLoaded().catch(err => console.warn('Builders not available for snapshot', err)));
  if (!state.schoolsLoaded) tasks.push(loadSchools(false).catch(err => console.warn('Schools not available for snapshot', err)));
  if (!state.poisLoaded) tasks.push(loadPOIs(false).catch(err => console.warn('Retail not available for snapshot', err)));
  if (!state.lifestyleLoaded) tasks.push(loadLifestyle(false).catch(err => console.warn('Lifestyle not available for snapshot', err)));
  if (!state.acsMeanIncomeLoaded) tasks.push(ensureAcsMeanIncomeLoaded().catch(err => console.warn('ACS Mean Income not available for preview', err)));
  await Promise.allSettled(tasks);
}

async function handleMarketSnapshotPoint(latlng) {
  if (!marketSnapshotModeActive() || !state.marketSnapshot.radiusMiles) return;
  const center = latlng instanceof L.LatLng ? latlng : L.latLng(latlng.lat, latlng.lng);
  showRadiusPrompt('snapshot', center, state.marketSnapshot.radiusMiles);
}

function openMarketSnapshotReportFromPrompt() {
  const s = state.marketSnapshot || {};
  if (!s.pendingCenter || !s.radiusMiles) return false;
  const center = s.pendingCenter instanceof L.LatLng ? s.pendingCenter : L.latLng(s.pendingCenter.lat, s.pendingCenter.lng);
  const radius = Number(s.radiusMiles);
  if (![1, 3, 5, 10].includes(radius)) return false;
  const subtitle = `${marketSnapshotRadiusLabel(radius)} centered at ${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}`;

  resetMarketSnapshotMode();
  openMarketSnapshotModal('Market Preview', subtitle, '<div class="snapshot-loading"><b>Market Preview</b><br>Loading market data...</div>');

  const render = () => {
    const overlay = document.getElementById('marketSnapshotModal');
    const body = document.getElementById('marketSnapshotModalBody');
    if (!overlay?.classList.contains('active') || !body) return;
    try {
      body.innerHTML = buildMarketPreviewHtml(center, radius);
    } catch (err) {
      console.error('Market Preview rendering failed', err);
      body.innerHTML = `<div class="snapshot-error"><b>Market Preview could not be rendered.</b><br>${escapeHtml(err?.message || String(err))}</div>`;
    }
  };
  render();
  Promise.allSettled([ensureQuickviewDataLoaded(), ensureSnapshotDataLoaded(), ensureAcsMeanIncomeLoaded()]).then(render);
  return true;
}

function openNewDealMarketPreview(deal, radiusMiles) {
  const lat = Number(deal?.lat);
  const lng = Number(deal?.lng);
  const radius = Number(radiusMiles);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || ![3, 5].includes(radius)) return false;
  const center = L.latLng(lat, lng);
  state.marketSnapshot = state.marketSnapshot || { active: false, radiusMiles: null, awaitingPoint: false, busy: false, pendingCenter: null, radiusLayer: null, radiusCircle: null, promptMarker: null, promptEl: null };
  clearRadiusPromptOverlay('snapshot');
  state.marketSnapshot.pendingCenter = center;
  state.marketSnapshot.radiusMiles = radius;
  state.marketSnapshot.active = false;
  state.marketSnapshot.awaitingPoint = false;
  return openMarketSnapshotReportFromPrompt();
}


const NEW_DEALS_STORAGE_KEY = 'gcsa.newDeals.v1';
const NEW_DEALS_COLLECTION = 'newDeals';
const NEW_DEAL_CATEGORY = Object.freeze({ NEW_DEAL: 'newDeal', COLD_LEAD: 'coldLead', DEAD_DEAL: 'deadDeal', GREENFOLDERED_DEAL: 'greenfolderedDeal' });
const NEW_DEAL_CATEGORY_ORDER = Object.freeze([
  NEW_DEAL_CATEGORY.NEW_DEAL,
  NEW_DEAL_CATEGORY.COLD_LEAD,
  NEW_DEAL_CATEGORY.DEAD_DEAL,
  NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL
]);

function newDealCategory(deal) {
  const value = String(deal?.category || '').trim().toLowerCase();
  if (['greenfoldereddeal', 'greenfoldered-deal', 'greenfoldered_deal', 'greenfoldered', 'green-foldered', 'green_foldered'].includes(value)) return NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL;
  if (['deaddeal', 'dead-deal', 'dead_deal', 'dead'].includes(value)) return NEW_DEAL_CATEGORY.DEAD_DEAL;
  return ['coldlead', 'cold-lead', 'cold_lead', 'cold'].includes(value)
    ? NEW_DEAL_CATEGORY.COLD_LEAD
    : NEW_DEAL_CATEGORY.NEW_DEAL;
}

function newDealCategoryLabel(dealOrCategory) {
  const category = typeof dealOrCategory === 'string'
    ? newDealCategory({ category: dealOrCategory })
    : newDealCategory(dealOrCategory);
  if (category === NEW_DEAL_CATEGORY.COLD_LEAD) return 'Cold Deal';
  if (category === NEW_DEAL_CATEGORY.DEAD_DEAL) return 'Dead Deal';
  if (category === NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL) return 'Greenfoldered Deal';
  return 'New Deal';
}

function newDealCategoryPluralLabel(category) {
  const normalized = newDealCategory({ category });
  if (normalized === NEW_DEAL_CATEGORY.COLD_LEAD) return 'Cold Deals';
  if (normalized === NEW_DEAL_CATEGORY.DEAD_DEAL) return 'Dead Deals';
  if (normalized === NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL) return 'Greenfoldered Deals';
  return 'New Deals';
}

function newDealCategoryToggleId(category) {
  const normalized = newDealCategory({ category });
  if (normalized === NEW_DEAL_CATEGORY.COLD_LEAD) return 'toggleColdDeals';
  if (normalized === NEW_DEAL_CATEGORY.DEAD_DEAL) return 'toggleDeadDeals';
  if (normalized === NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL) return 'toggleGreenfolderedDeals';
  return 'toggleNewDeals';
}

function newDealSelectionKey(deal) {
  return String(deal?.id || '').trim();
}

function newDealIsSelected(deal) {
  const key = newDealSelectionKey(deal);
  return !!key && state.selectedNewDealIds.has(key);
}

function setNewDealSelected(deal, selected) {
  const key = newDealSelectionKey(deal);
  if (!key) return false;
  if (selected) state.selectedNewDealIds.add(key);
  else state.selectedNewDealIds.delete(key);
  return selected;
}

function newDealCategoryEnabled(deal) {
  if (state.builderFilters && state.builderFilters.SelectedCommunities) return newDealIsSelected(deal);
  return state.newDealFilters[newDealCategory(deal)] !== false;
}

function visiblePrivateDeals() {
  return (state.newDeals || []).filter(newDealCategoryEnabled);
}

function newDealCategoryCount(category) {
  return (state.newDeals || []).filter(deal => newDealCategory(deal) === category).length;
}

function anyNewDealCategoryEnabled() {
  return NEW_DEAL_CATEGORY_ORDER.some(category => !!state.newDealFilters[category]);
}

function firebaseNewDealsConfigured() {
  const cfg = globalThis.GCSA_FIREBASE_CONFIG || {};
  const required = ['apiKey', 'authDomain', 'projectId', 'appId'];
  return required.every(k => cfg[k] && !String(cfg[k]).includes('REPLACE_'));
}

function newDealEditorEmail() {
  return String(globalThis.GCSA_FIREBASE_EDITOR_EMAIL || 'newdeals.shared@lennar.com').trim().toLowerCase();
}

function newDealAuthorizedUser(user) {
  return !!user?.email && String(user.email).trim().toLowerCase() === newDealEditorEmail();
}

async function authorizeNewDealEditing() {
  if (newDealAuthorizedUser(state.newDealsUser)) return true;
  if (!state.newDealsFirebaseReady) await initializeFirebaseNewDeals();
  if (!state.newDealsFirebaseReady) {
    alert('Firebase is not configured yet. See FIREBASE_SETUP.md in the patch.');
    return false;
  }
  const password = prompt('Enter the New Deals team password:');
  if (password === null) return false;
  if (!password) {
    alert('A password is required to access New Deals.');
    return false;
  }
  try {
    const auth = firebase.auth();
    await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
    const result = await auth.signInWithEmailAndPassword(newDealEditorEmail(), password);
    if (!newDealAuthorizedUser(result.user)) {
      await auth.signOut();
      alert('This account is not authorized to access New Deals.');
      return false;
    }
    await waitForPrivateNewDealsSubscription(2500);
    return true;
  } catch (err) {
    console.error(err);
    const code = String(err?.code || '');
    if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
      alert('Incorrect New Deals password.');
    } else {
      alert(`New Deals could not be unlocked: ${err.message || err}`);
    }
    return false;
  }
}

function stopNewDealsCloudListener() {
  if (state.newDealsUnsubscribe) {
    try { state.newDealsUnsubscribe(); } catch (_) {}
    state.newDealsUnsubscribe = null;
  }
}

function clearPrivateNewDealsData() {
  stopNewDealsCloudListener();
  state.newDeals = [];
  state.newDealsCloudLoaded = false;
  state.newDealsListExpanded = false;
  const pipelineToggle = document.getElementById('toggleDealPipeline');
  const pipelineDetails = document.getElementById('dealPipelineDetails');
  if (pipelineToggle) pipelineToggle.checked = false;
  if (pipelineDetails) pipelineDetails.hidden = true;
  state.newDealsAddMode = false;
  state.newDealsAddCategory = null;
  state.newDealsAddCategoryChooserOpen = false;
  state.newDealFilters.newDeal = false;
  state.newDealFilters.coldLead = false;
  state.newDealFilters.deadDeal = false;
  state.newDealFilters.greenfolderedDeal = false;
  ['toggleNewDeals', 'toggleColdDeals', 'toggleDeadDeals', 'toggleGreenfolderedDeals'].forEach(id => {
    const toggle = document.getElementById(id);
    if (toggle) toggle.checked = false;
  });
  if (state.map && state.newDealsLayer) {
    try { if (state.map.hasLayer(state.newDealsLayer)) state.map.removeLayer(state.newDealsLayer); } catch (_) {}
    try { state.newDealsLayer.clearLayers(); } catch (_) {}
  }
  renderNewDealsSidebarList();
  updateNewDealsUI();
}

function waitForPrivateNewDealsSubscription(timeoutMs = 2500) {
  if (state.newDealsCloudLoaded && state.newDealsUnsubscribe) return Promise.resolve();
  return new Promise(resolve => {
    const started = Date.now();
    const poll = () => {
      if (state.newDealsCloudLoaded && state.newDealsUnsubscribe) return resolve();
      if (Date.now() - started >= timeoutMs) return resolve();
      setTimeout(poll, 50);
    };
    poll();
  });
}

function subscribeToPrivateNewDeals() {
  stopNewDealsCloudListener();
  if (!state.newDealsFirebaseReady || !newDealAuthorizedUser(state.newDealsUser)) return;
  const db = firebase.firestore();
  state.newDealsUnsubscribe = db.collection(NEW_DEALS_COLLECTION).onSnapshot(snapshot => {
    const openPopup = state.map && state.map._popup;
    const openMarker = openPopup && openPopup._source;
    const openDealId = openMarker && openMarker.options && openMarker.options.newDealId;
    const popupWasPinned = !!(openMarker && openMarker._atlasPopupPinned);
    state.newDeals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(d => Number.isFinite(Number(d.lat)) && Number.isFinite(Number(d.lng)));
    state.newDeals.sort((a,b) => String(a.name||'').localeCompare(String(b.name||'')));
    state.newDealsCloudLoaded = true;
    saveLocalNewDealsBackup();
    rebuildNewDealsLayer();
    if (openDealId) {
      requestAnimationFrame(() => {
        const updatedMarker = findNewDealMarker(openDealId);
        if (!updatedMarker) return;
        updatedMarker._atlasPopupPinned = popupWasPinned;
        updatedMarker.openPopup();
      });
    }
    updateNewDealsUI();
  }, err => {
    console.error('Private New Deals Firestore listener failed', err);
    clearPrivateNewDealsData();
    updateNewDealsAuthUI('Private New Deals could not be loaded. Check Firebase permissions.');
  });
}

function scopePinLabelElement(text) {
  const label = document.createElement('span');
  label.textContent = String(text || '').trim();
  return label;
}

function applyScopePinLabel(marker, text) {
  if (!marker) return;
  marker._scopePinLabelText = String(text || '').trim();
  if (!state.builderLabelsVisible || !marker._scopePinLabelText) return;
  marker.bindTooltip(scopePinLabelElement(marker._scopePinLabelText), {
    permanent: true,
    direction: 'top',
    offset: [0, -14],
    opacity: 1,
    className: 'scope-pin-label',
    interactive: false
  });
}

function refreshScopePinLabels() {
  [state.builderLayer, state.newDealsLayer].forEach(layerGroup => {
    if (!layerGroup || typeof layerGroup.eachLayer !== 'function') return;
    layerGroup.eachLayer(marker => {
      if (!marker || !marker._scopePinLabelText) return;
      marker.unbindTooltip();
      if (state.builderLabelsVisible) applyScopePinLabel(marker, marker._scopePinLabelText);
    });
  });
}



function newDealIcon(deal) {
  const rawName = String(deal?.name || '').trim();
  const initial = escapeHtml((rawName ? rawName.charAt(0) : '?').toUpperCase());
  const category = newDealCategory(deal);
  const markerClass = category === NEW_DEAL_CATEGORY.COLD_LEAD
    ? 'new-deal-marker cold-lead-marker'
    : (category === NEW_DEAL_CATEGORY.DEAD_DEAL
      ? 'new-deal-marker dead-deal-marker'
      : (category === NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL ? 'new-deal-marker greenfoldered-deal-marker' : 'new-deal-marker'));
  return L.divIcon({
    className: '',
    html: `<div class="${markerClass}">${initial}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });
}

function dealsFromGeoJson(collection) {
  return (collection?.features || []).map((feature, index) => {
    const coords = feature?.geometry?.coordinates || [];
    const p = feature?.properties || {};
    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return {
      id: p.id || `shared-deal-${index}-${lat.toFixed(6)}-${lng.toFixed(6)}`,
      name: String(p.name || 'New Deal'), lat, lng,
      city: String(p.city || ''), submarket: String(p.submarket || ''), createdAt: p.createdAt || '',
      category: newDealCategory({ category: p.category })
    };
  }).filter(Boolean);
}

function readLocalNewDeals() {
  try {
    const raw = localStorage.getItem(NEW_DEALS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(d => Number.isFinite(Number(d.lat)) && Number.isFinite(Number(d.lng))) : [];
  } catch (_) { return []; }
}

function saveLocalNewDealsBackup() {
  try { localStorage.setItem(NEW_DEALS_STORAGE_KEY, JSON.stringify(state.newDeals || [])); } catch (_) {}
}

function updateNewDealsAuthUI(message = '') {
  const status = document.getElementById('newDealsAuthStatus');
  const configured = firebaseNewDealsConfigured();
  const authorized = newDealAuthorizedUser(state.newDealsUser);
  const accessBadge = document.getElementById('dealPipelineAccessBadge');
  if (accessBadge) {
    accessBadge.textContent = authorized ? 'Unlocked' : 'Private';
    accessBadge.classList.toggle('unlocked', authorized);
  }
  const badge = document.getElementById('newDealsCountBadge');
  const coldBadge = document.getElementById('coldDealsCountBadge');
  const deadBadge = document.getElementById('deadDealsCountBadge');
  const greenfolderedBadge = document.getElementById('greenfolderedDealsCountBadge');
  const addBtn = document.getElementById('addNewDealPin');
  const listBtn = document.getElementById('toggleNewDealsList');
  if (status) {
    if (message) status.textContent = message;
    else if (!configured) status.textContent = 'Firebase setup required — see FIREBASE_SETUP.md.';
    else if (authorized) status.textContent = 'Private • Deals unlocked for this session';
    else status.textContent = 'Private • enter the team password to view Deals';
  }
  if (badge) badge.textContent = authorized ? `${newDealCategoryCount(NEW_DEAL_CATEGORY.NEW_DEAL)} deals` : 'Private';
  if (coldBadge) coldBadge.textContent = authorized ? `${newDealCategoryCount(NEW_DEAL_CATEGORY.COLD_LEAD)} deals` : 'Private';
  if (deadBadge) deadBadge.textContent = authorized ? `${newDealCategoryCount(NEW_DEAL_CATEGORY.DEAD_DEAL)} deals` : 'Private';
  if (greenfolderedBadge) greenfolderedBadge.textContent = authorized ? `${newDealCategoryCount(NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL)} deals` : 'Private';
  if (addBtn) addBtn.disabled = !configured || !authorized;
  if (listBtn) {
    listBtn.disabled = !authorized;
    listBtn.hidden = !authorized;
  }
  if (!authorized) {
    state.newDealsListExpanded = false;
    const list = document.getElementById('newDealsSidebarList');
    if (list) list.hidden = true;
  }
}


function findNewDealMarker(dealId) {
  let found = null;
  if (!state.newDealsLayer) return found;
  state.newDealsLayer.eachLayer(layer => {
    if (!found && layer?.options?.newDealId === dealId) found = layer;
  });
  return found;
}

async function focusNewDealFromSidebar(deal) {
  if (!deal || !state.map) return;
  if (!newDealAuthorizedUser(state.newDealsUser) && !(await authorizeNewDealEditing())) return;
  const category = newDealCategory(deal);
  if (!state.builderFilters.SelectedCommunities) {
    const toggle = document.getElementById(newDealCategoryToggleId(category));
    if (toggle) toggle.checked = true;
    state.newDealFilters[category] = true;
  }
  rebuildNewDealsLayer();
  ensureNewDealsLayerVisible(true);
  const lat = Number(deal.lat), lng = Number(deal.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

  // Cancel any in-progress fitBounds/flyTo animation before forcing the deal view.
  state.map.stop();
  state.map.setView([lat, lng], 12, { animate: false });

  // Open only after the forced view is committed. New Deal popups have autoPan
  // disabled so opening the summary cannot change the requested map extent.
  requestAnimationFrame(() => {
    const marker = findNewDealMarker(deal.id);
    if (marker) marker.openPopup();
  });
}

function submarketNumberForName(name) {
  const key = normalizeSubmarketName(name);
  return Object.prototype.hasOwnProperty.call(submarketNumberLookup, key) ? submarketNumberLookup[key] : null;
}

function renderNewDealsSidebarList() {
  const list = document.getElementById('newDealsSidebarList');
  const btn = document.getElementById('toggleNewDealsList');
  if (!list || !btn) return;
  const expanded = !!state.newDealsListExpanded;
  const deals = visiblePrivateDeals();
  btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  btn.textContent = expanded ? `Hide Deals (${deals.length})` : `Show Deals (${deals.length})`;
  list.hidden = !expanded;
  list.replaceChildren();
  if (!expanded) return;

  if (!deals.length) {
    const empty = document.createElement('div');
    empty.className = 'new-deals-list-empty';
    empty.textContent = state.builderFilters.SelectedCommunities
      ? 'No selected New Deal, Cold Deal, Dead Deal, or Greenfoldered Deal pins.'
      : (anyNewDealCategoryEnabled() ? 'No pins in the selected category.' : 'Select New Deals, Cold Deals, Dead Deals, and/or Greenfoldered Deals to show pins.');
    list.appendChild(empty);
    return;
  }

  NEW_DEAL_CATEGORY_ORDER.forEach(category => {
    const categoryDeals = deals.filter(deal => newDealCategory(deal) === category);
    if (!categoryDeals.length) return;

    const categoryHeading = document.createElement('div');
    categoryHeading.className = 'new-deal-category-heading';
    categoryHeading.textContent = `${newDealCategoryPluralLabel(category)} (${categoryDeals.length})`;
    list.appendChild(categoryHeading);

    const groups = new Map();
    categoryDeals.forEach(deal => {
      const submarketName = String(deal.submarket || '').trim();
      const number = submarketNumberForName(submarketName);
      const key = number != null ? `number:${number}` : `outside:${normalizeSubmarketName(submarketName) || 'outside'}`;
      if (!groups.has(key)) groups.set(key, { number, name: submarketName || 'Outside Submarket Boundary', deals: [] });
      groups.get(key).deals.push(deal);
    });

    [...groups.values()].sort((a, b) => {
      const aNum = Number.isFinite(a.number) ? a.number : Number.POSITIVE_INFINITY;
      const bNum = Number.isFinite(b.number) ? b.number : Number.POSITIVE_INFINITY;
      if (aNum !== bNum) return aNum - bNum;
      return String(a.name || '').localeCompare(String(b.name || ''));
    }).forEach(group => {
      group.deals.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
      const section = document.createElement('div');
      section.className = 'new-deal-submarket-group';
      const heading = document.createElement('div');
      heading.className = 'new-deal-submarket-heading';
      heading.textContent = Number.isFinite(group.number) ? `${group.number}. ${group.name}` : group.name;
      section.appendChild(heading);
      group.deals.forEach(deal => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'new-deal-list-item';
        item.textContent = deal.name || newDealCategoryLabel(deal);
        item.title = deal.city ? `${deal.name || newDealCategoryLabel(deal)} — ${deal.city}` : (deal.name || newDealCategoryLabel(deal));
        item.addEventListener('click', () => { focusNewDealFromSidebar(deal).catch(err => console.error(err)); });
        section.appendChild(item);
      });
      list.appendChild(section);
    });
  });
}

function updateNewDealsUI() {
  const addBtn = document.getElementById('addNewDealPin');
  const addChoice = document.getElementById('newDealAddCategoryChoice');
  if (addBtn) {
    const addActive = !!(state.newDealsAddMode || state.newDealsAddCategoryChooserOpen);
    addBtn.classList.toggle('active', addActive);
    addBtn.textContent = state.newDealsAddMode
      ? `Click Map to Place ${newDealCategoryLabel(state.newDealsAddCategory)}`
      : (state.newDealsAddCategoryChooserOpen ? 'Cancel Add Pin' : 'Add Pin to Map');
  }
  if (addChoice) addChoice.hidden = !state.newDealsAddCategoryChooserOpen;
  const hint = document.getElementById('newDealsHint');
  if (hint) hint.textContent = state.newDealsAddMode
    ? `Click anywhere on the map to place the ${newDealCategoryLabel(state.newDealsAddCategory).toLowerCase()}.`
    : (state.newDealsAddCategoryChooserOpen
      ? 'Choose the type of pin, then click its location on the map.'
      : (newDealAuthorizedUser(state.newDealsUser) ? 'Private Deals unlocked. Add, move, convert, and delete are enabled.' : 'Deals are private. Enter the team password to view the pins.'));
  if (state.map) state.map.getContainer().classList.toggle('new-deal-add-mode', !!state.newDealsAddMode);
  renderNewDealsSidebarList();
  updateNewDealsAuthUI();
}

async function initializeFirebaseNewDeals() {
  if (!firebaseNewDealsConfigured() || !globalThis.firebase) {
    updateNewDealsAuthUI();
    return false;
  }
  try {
    if (!firebase.apps.length) firebase.initializeApp(globalThis.GCSA_FIREBASE_CONFIG);
    state.newDealsFirebaseReady = true;
    const auth = firebase.auth();
    await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
    if (!state.newDealsAuthListenerInstalled) {
      state.newDealsAuthListenerInstalled = true;
      auth.onAuthStateChanged(user => {
        state.newDealsUser = user || null;
        if (newDealAuthorizedUser(state.newDealsUser)) {
          subscribeToPrivateNewDeals();
        } else {
          clearPrivateNewDealsData();
        }
        updateNewDealsAuthUI();
      });
    }
    const currentUser = auth.currentUser;
    state.newDealsUser = currentUser || null;
    if (newDealAuthorizedUser(currentUser)) subscribeToPrivateNewDeals();
    else clearPrivateNewDealsData();
    updateNewDealsAuthUI();
    return true;
  } catch (err) {
    console.error('Firebase initialization failed', err);
    updateNewDealsAuthUI('Firebase could not initialize. Check js/firebase-config.js.');
    return false;
  }
}


async function setNewDealAddMode(active, category = NEW_DEAL_CATEGORY.NEW_DEAL) {
  if (active && !await authorizeNewDealEditing()) return;
  if (active && state.directions.active) endDirections();
  if (active && state.builderFilters.SelectedCommunities) {
    state.builderFilters.SelectedCommunities = false;
    const selectedInput = document.querySelector('.builder-filter[data-builder-filter="SelectedCommunities"]');
    if (selectedInput) selectedInput.checked = false;
    applyBuilderFilters();
  }
  state.newDealsAddMode = !!active;
  state.newDealsAddCategory = state.newDealsAddMode ? newDealCategory({ category }) : null;
  state.newDealsAddCategoryChooserOpen = false;
  if (state.newDealsAddMode) {
    const toggle = document.getElementById(newDealCategoryToggleId(state.newDealsAddCategory));
    if (toggle) toggle.checked = true;
    state.newDealFilters[state.newDealsAddCategory] = true;
    rebuildNewDealsLayer();
    ensureNewDealsLayerVisible(true);
    if (!state.buildersLoaded) loadBuilders(false).catch(() => {});
  }
  updateNewDealsUI();
}

async function promptForNewDealAddCategory() {
  if (state.newDealsAddMode || state.newDealsAddCategoryChooserOpen) {
    await setNewDealAddMode(false);
    return;
  }
  if (!await authorizeNewDealEditing()) return;
  state.newDealsAddCategoryChooserOpen = true;
  state.newDealsAddCategory = null;
  updateNewDealsUI();
}

function newDealLocationContext(latlng) {
  const point = [Number(latlng.lng), Number(latlng.lat)];
  const match = (state.features || []).find(f => pointInFeature(point, f));
  const submarket = match?.properties?.DisplayName || '';
  let nearestCity = '', nearestDistance = Infinity;
  const consider = (lat, lng, city) => {
    if (!city || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return;
    const d = latlng.distanceTo(L.latLng(Number(lat), Number(lng))) / 1609.344;
    if (d < nearestDistance) { nearestDistance = d; nearestCity = String(city).trim(); }
  };
  (state.builders || []).forEach(f => { const c=f?.geometry?.coordinates||[]; consider(c[1],c[0],f?.properties?.City); });
  (state.healthcare || []).forEach(f => { const c=f?.geometry?.coordinates||[]; consider(c[1],c[0],f?.properties?.City); });
  (state.schools || []).forEach(f => { const c=f?.geometry?.coordinates||[]; consider(c[1],c[0],f?.properties?.CITY); });
  return { city: nearestDistance <= 12 ? nearestCity : '', submarket };
}

async function deleteNewDeal(deal) {
  if (!await authorizeNewDealEditing()) return;
  try { await firebase.firestore().collection(NEW_DEALS_COLLECTION).doc(deal.id).delete(); }
  catch (err) { console.error(err); alert(`${newDealCategoryLabel(deal)} could not be deleted: ${err.message || err}`); }
}

async function moveNewDeal(deal) {
  if (!await authorizeNewDealEditing()) return;
  if (!state.map || !state.newDealsLayer) return;

  let marker = null;
  state.newDealsLayer.eachLayer(layer => {
    if (!marker && layer?.options?.newDealId === deal.id) marker = layer;
  });
  if (!marker || !marker.dragging) {
    alert(`This ${newDealCategoryLabel(deal)} pin could not be put into move mode. Refresh SCOPE and try again.`);
    return;
  }

  const original = marker.getLatLng();
  state.map.closePopup();
  marker.dragging.enable();
  marker.getElement()?.classList.add('new-deal-move-active');
  marker.bindTooltip('Drag this pin to its new location, then release.', {
    direction: 'top', offset: [0, -14], className: 'new-deal-move-tooltip'
  }).openTooltip();

  marker.once('dragend', async () => {
    marker.dragging.disable();
    marker.getElement()?.classList.remove('new-deal-move-active');
    marker.closeTooltip();
    marker.unbindTooltip();

    const moved = marker.getLatLng();
    const name = deal.name || `this ${newDealCategoryLabel(deal)}`;
    applyScopePinLabel(marker, deal.name || newDealCategoryLabel(deal));
    if (!confirm(`Move ${name} to ${moved.lat.toFixed(5)}, ${moved.lng.toFixed(5)}?`)) {
      marker.setLatLng(original);
      return;
    }

    try {
      const context = newDealLocationContext(moved);
      await firebase.firestore().collection(NEW_DEALS_COLLECTION).doc(deal.id).update({
        lat: Number(moved.lat),
        lng: Number(moved.lng),
        city: context.city || '',
        submarket: context.submarket || '',
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
      marker.setLatLng(original);
      alert(`${newDealCategoryLabel(deal)} could not be moved: ${err.message || err}`);
    }
  });
}

async function changeNewDealCategory(deal, requestedCategory) {
  if (!deal?.id || !await authorizeNewDealEditing()) return;
  const current = newDealCategory(deal);
  const next = newDealCategory({ category: requestedCategory });
  if (next === current) return;
  try {
    await firebase.firestore().collection(NEW_DEALS_COLLECTION).doc(deal.id).update({
      category: next,
      updatedAt: new Date().toISOString()
    });
    if (!state.builderFilters.SelectedCommunities) {
      const pipelineToggle = document.getElementById('toggleDealPipeline');
      const pipelineDetails = document.getElementById('dealPipelineDetails');
      if (pipelineToggle) pipelineToggle.checked = true;
      if (pipelineDetails) pipelineDetails.hidden = false;
      state.newDealFilters[next] = true;
      const nextToggle = document.getElementById(newDealCategoryToggleId(next));
      if (nextToggle) nextToggle.checked = true;
    }
    state.map?.closePopup();
  } catch (err) {
    console.error(err);
    alert(`${newDealCategoryLabel(deal)} could not be converted: ${err.message || err}`);
  }
}

function renderNewDealPopupTitle(deal, wrap) {
  const row = wrap.querySelector('.new-deal-title-row');
  if (!row) return;
  row.innerHTML = `
    <h3 class="new-deal-title">${escapeHtml(deal.name || newDealCategoryLabel(deal))}</h3>
    <button type="button" class="new-deal-rename-btn" title="Rename pin" aria-label="Rename pin">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M4 16.5V20h3.5L18.8 8.7l-3.5-3.5L4 16.5Zm17.3-9.8a.93.93 0 0 0 0-1.3l-2.7-2.7a.93.93 0 0 0-1.3 0l-1.7 1.7 3.5 3.5 2.2-1.2Z"/>
      </svg>
    </button>`;
  row.querySelector('.new-deal-rename-btn')?.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    if (typeof L !== 'undefined' && L.DomEvent) L.DomEvent.stop(event);
    beginNewDealRename(deal, wrap);
  });
}

function beginNewDealRename(deal, wrap) {
  const row = wrap.querySelector('.new-deal-title-row');
  if (!row || row.querySelector('.new-deal-rename-input')) return;
  const originalName = String(deal.name || '').trim();
  row.innerHTML = `
    <input class="new-deal-rename-input" type="text" maxlength="120" aria-label="New pin name" value="${escapeHtml(originalName)}">
    <button type="button" class="new-deal-rename-save">Save</button>
    <button type="button" class="new-deal-rename-cancel" aria-label="Cancel rename" title="Cancel">×</button>`;
  const input = row.querySelector('.new-deal-rename-input');
  const saveButton = row.querySelector('.new-deal-rename-save');
  const cancelButton = row.querySelector('.new-deal-rename-cancel');
  const finish = () => renderNewDealPopupTitle(deal, wrap);
  const cancel = event => {
    event?.preventDefault();
    event?.stopPropagation();
    finish();
  };
  cancelButton?.addEventListener('click', cancel);
  input?.addEventListener('keydown', event => {
    if (event.key === 'Escape') cancel(event);
    if (event.key === 'Enter') {
      event.preventDefault();
      saveButton?.click();
    }
  });
  saveButton?.addEventListener('click', async event => {
    event.preventDefault();
    event.stopPropagation();
    if (typeof L !== 'undefined' && L.DomEvent) L.DomEvent.stop(event);
    const nextName = String(input?.value || '').trim();
    if (!nextName) {
      input?.setCustomValidity('Enter a name for this pin.');
      input?.reportValidity();
      input?.focus();
      return;
    }
    if (nextName === originalName) {
      finish();
      return;
    }
    if (!await authorizeNewDealEditing()) {
      if (input?.isConnected) input.focus();
      return;
    }
    saveButton.disabled = true;
    saveButton.textContent = 'Saving…';
    try {
      const updatedAt = new Date().toISOString();
      await firebase.firestore().collection(NEW_DEALS_COLLECTION).doc(deal.id).update({
        name: nextName,
        updatedAt
      });
      deal.name = nextName;
      deal.updatedAt = updatedAt;
      const marker = findNewDealMarker(deal.id);
      if (marker) {
        marker._atlasDirectionsLabel = nextName;
        marker._scopePinLabelText = nextName;
        if (marker.getTooltip && marker.getTooltip() && state.builderLabelsVisible) {
          marker.setTooltipContent(scopePinLabelElement(nextName));
        }
      }
      finish();
    } catch (err) {
      console.error('Private deal rename failed', err);
      saveButton.disabled = false;
      saveButton.textContent = 'Save';
      alert(`Pin name could not be updated: ${err.message || err}`);
    }
  });
  input?.focus();
  input?.select();
}

function newDealPopupContent(deal) {
  const wrap = document.createElement('div');
  wrap.className = 'builder-popup new-deal-popup';
  if (typeof L !== 'undefined' && L.DomEvent) {
    L.DomEvent.disableClickPropagation(wrap);
    L.DomEvent.disableScrollPropagation(wrap);
  }
  const cityText = deal.city ? escapeHtml(deal.city) : '-';
  const submarketText = deal.submarket ? escapeHtml(deal.submarket) : 'Outside submarket boundary';
  const category = newDealCategory(deal);
  const categoryLabel = newDealCategoryLabel(deal);
  const conversionTargets = NEW_DEAL_CATEGORY_ORDER.filter(target => target !== category);
  const conversionButtons = conversionTargets
    .map(target => `<button type="button" class="new-deal-category-btn" data-target-category="${target}">Change to ${newDealCategoryLabel(target)}</button>`)
    .join('');
  const isSelected = newDealIsSelected(deal);
  wrap.innerHTML = `<div class="new-deal-title-row"></div>
    <p><b>Category:</b> ${categoryLabel}</p>
    <p><b>Coordinates:</b> ${Number(deal.lat).toFixed(5)}, ${Number(deal.lng).toFixed(5)}</p>
    <p><b>City:</b> ${cityText}</p><p><b>Submarket:</b> ${submarketText}</p>
    <div class="new-deal-popup-actions">
      <button type="button" class="new-deal-preview-btn" data-radius="3">3 Mile Preview</button>
      <button type="button" class="new-deal-preview-btn" data-radius="5">5 Mile Preview</button>
      <button type="button" class="new-deal-move-btn">Move Pin</button>
      <button type="button" class="new-deal-delete-btn">Delete Pin</button>
      ${conversionButtons}
      <button type="button" class="new-deal-select-btn${isSelected ? ' selected' : ''}" aria-pressed="${isSelected ? 'true' : 'false'}">${isSelected ? 'Selected' : 'Select'}</button>
    </div>`;
  renderNewDealPopupTitle(deal, wrap);
  wrap.querySelectorAll('.new-deal-preview-btn').forEach(btn => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openNewDealMarketPreview(deal, Number(btn.dataset.radius));
    });
  });
  const move = wrap.querySelector('.new-deal-move-btn');
  if (move) move.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    moveNewDeal(deal);
  });
  wrap.querySelectorAll('.new-deal-category-btn').forEach(changeCategory => {
    changeCategory.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await changeNewDealCategory(deal, changeCategory.dataset.targetCategory);
    });
  });
  const select = wrap.querySelector('.new-deal-select-btn');
  if (select) select.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (typeof L !== 'undefined' && L.DomEvent) L.DomEvent.stop(event);
    const selected = !newDealIsSelected(deal);
    setNewDealSelected(deal, selected);
    select.textContent = selected ? 'Selected' : 'Select';
    select.classList.toggle('selected', selected);
    select.setAttribute('aria-pressed', selected ? 'true' : 'false');
    if (state.builderFilters.SelectedCommunities) {
      rebuildNewDealsLayer();
      updateBuilderFilterPanel();
    } else {
      updateBuilderFilterPanel();
    }
  });
  const del = wrap.querySelector('.new-deal-delete-btn');
  if (del) {
    del.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!confirm(`Delete ${deal.name || `this ${categoryLabel}`} for everyone?`)) return;
      await deleteNewDeal(deal); state.map?.closePopup();
    });
  }
  return wrap;
}

function rebuildNewDealsLayer() {
  if (!state.map) return;
  const authorized = newDealAuthorizedUser(state.newDealsUser);
  const shouldBeVisible = authorized && (anyNewDealCategoryEnabled() || !!state.builderFilters.SelectedCommunities);
  if (state.newDealsLayer && state.map.hasLayer(state.newDealsLayer)) state.map.removeLayer(state.newDealsLayer);
  const selectedPinsMode = !!state.builderFilters.SelectedCommunities;
  const dealLayer = selectedPinsMode
    ? enableSelectedPinsSpiderfy(L.markerClusterGroup(selectedPinsClusterOptions()))
    : L.layerGroup();
  state.newDealsLayer = dealLayer;
  (authorized ? visiblePrivateDeals() : []).forEach(deal => {
    const marker = L.marker([Number(deal.lat), Number(deal.lng)], { icon: newDealIcon(deal), zIndexOffset: 1200, newDealId: deal.id });
    marker._atlasDirectionsLabel = deal.name || newDealCategoryLabel(deal);
    applyScopePinLabel(marker, deal.name || newDealCategoryLabel(deal));
    marker.bindPopup(() => newDealPopupContent(deal), { minWidth: 220, autoPan: false });
    enableMarkerHoverPopup(marker);
    state.newDealsLayer.addLayer(marker);
  });
  if (shouldBeVisible) state.newDealsLayer.addTo(state.map);
  updateNewDealsUI();
}


function ensureNewDealsLayerVisible(visible) {
  const authorized = newDealAuthorizedUser(state.newDealsUser);
  if (visible && !authorized) return;
  if (!state.newDealsLayer) rebuildNewDealsLayer();
  if (!state.newDealsLayer || !state.map) return;
  if (visible) { if (!state.map.hasLayer(state.newDealsLayer)) state.newDealsLayer.addTo(state.map); }
  else if (state.map.hasLayer(state.newDealsLayer)) state.map.removeLayer(state.newDealsLayer);
}


async function openNewDealEditor(latlng, category = state.newDealsAddCategory || NEW_DEAL_CATEGORY.NEW_DEAL) {
  if (!await authorizeNewDealEditing()) { setNewDealAddMode(false); return; }
  const selectedCategory = newDealCategory({ category });
  const selectedCategoryLabel = newDealCategoryLabel(selectedCategory);
  const wrap = document.createElement('div');
  wrap.className = 'new-deal-editor';
  wrap.innerHTML = `<h3>Add ${selectedCategoryLabel}</h3><label>${selectedCategoryLabel} Name</label>
    <input type="text" class="new-deal-name-input" maxlength="120" placeholder="Enter ${selectedCategoryLabel.toLowerCase()} name">
    <div class="new-deal-editor-coords">${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}</div>
    <div class="new-deal-editor-actions"><button type="button" class="new-deal-cancel-btn">Cancel</button><button type="button" class="new-deal-save-btn">Save Pin</button></div>`;
  const popup = L.popup({ closeButton:true, autoClose:true, closeOnClick:false, minWidth:240 }).setLatLng(latlng).setContent(wrap).openOn(state.map);
  const input=wrap.querySelector('.new-deal-name-input'); setTimeout(()=>input?.focus(),50);
  const cancel=()=>{ state.map.closePopup(popup); setNewDealAddMode(false); };
  wrap.querySelector('.new-deal-cancel-btn')?.addEventListener('click',cancel);
  const save=async()=>{
    const name=String(input?.value||'').trim(); if(!name){input?.focus();return;}
    if(!state.buildersLoaded){try{await loadBuilders(false);}catch(_){}}
    const ctx=newDealLocationContext(latlng);
    const id=(globalThis.crypto?.randomUUID?.() || `deal-${Date.now()}-${Math.random().toString(36).slice(2,8)}`);
    const deal={name,lat:latlng.lat,lng:latlng.lng,city:ctx.city,submarket:ctx.submarket,category:selectedCategory,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    try {
      await firebase.firestore().collection(NEW_DEALS_COLLECTION).doc(id).set(deal);
      state.map.closePopup(popup); setNewDealAddMode(false);
    } catch(err) { console.error(err); alert(`${selectedCategoryLabel} could not be saved: ${err.message||err}`); }
  };
  wrap.querySelector('.new-deal-save-btn')?.addEventListener('click',save);
  input?.addEventListener('keydown',e=>{if(e.key==='Enter')save();});
}

function handleNewDealMapClick(latlng) {
  if (state.newDealsAddMode && latlng) openNewDealEditor(latlng, state.newDealsAddCategory);
}

const NEW_DEAL_PLACE_SEARCH_URL = 'https://photon.komoot.io/api/';
const NEW_DEAL_ADDRESS_SUGGEST_URL = 'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/suggest';
const NEW_DEAL_ADDRESS_FIND_URL = 'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates';
let newDealPlaceSearchTimer = null;
let newDealPlaceSearchAbort = null;
let newDealPlaceSuggestions = [];
let newDealPlaceActiveIndex = -1;
let newDealPlaceResultMarker = null;

function newDealPlaceLabel(feature) {
  if (feature?.provider === 'arcgis' || feature?.provider === 'arcgis-candidate') {
    const text = String(feature.text || 'Address');
    const comma = text.indexOf(',');
    return comma > 0
      ? { main: text.slice(0, comma).trim(), detail: text.slice(comma + 1).trim() }
      : { main: text, detail: 'Address' };
  }
  const p = feature?.properties || {};
  const main = p.name || p.street || p.city || p.locality || p.county || 'Location';
  const parts = [];
  const houseStreet = [p.housenumber, p.street].filter(Boolean).join(' ');
  if (houseStreet && houseStreet.toLowerCase() !== String(main).toLowerCase()) parts.push(houseStreet);
  [p.city || p.locality, p.state, p.postcode].filter(Boolean).forEach(v => {
    if (!parts.some(x => String(x).toLowerCase() === String(v).toLowerCase()) && String(v).toLowerCase() !== String(main).toLowerCase()) parts.push(v);
  });
  return { main: String(main), detail: parts.join(', ') };
}

function clearNewDealPlaceSuggestions() {
  newDealPlaceSuggestions = [];
  newDealPlaceActiveIndex = -1;
  const box = document.getElementById('newDealPlaceSuggestions');
  if (box) { box.innerHTML = ''; box.classList.remove('open'); }
}

function isNewDealAddressQuery(q) {
  return /^\s*\d/.test(String(q || ''));
}

function newDealPlaceIsAddress(feature) {
  if (feature?.provider === 'arcgis' || feature?.provider === 'arcgis-candidate') return true;
  const p = feature?.properties || {};
  const t = String(p.type || '').toLowerCase();
  const osmValue = String(p.osm_value || '').toLowerCase();
  return Boolean(p.housenumber && p.street) || t === 'house' || osmValue === 'house' || osmValue === 'residential';
}

function clearNewDealPlaceResultMarker() {
  if (newDealPlaceResultMarker && state.map) {
    try { state.map.removeLayer(newDealPlaceResultMarker); } catch (_) {}
  }
  newDealPlaceResultMarker = null;
}

function showNewDealPlaceResultMarker(lat, lng, label) {
  clearNewDealPlaceResultMarker();
  if (!state.map || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
  // Use a DivIcon instead of Leaflet's default image icon. This avoids the
  // intermittent missing-marker issue that can occur when default icon assets
  // are not yet resolved by the browser/CDN.
  const icon = L.divIcon({
    className: '',
    html: '<div style="width:20px;height:20px;background:#2563eb;border:3px solid #fff;border-radius:50%;box-shadow:0 1px 5px rgba(0,0,0,.45);box-sizing:border-box;"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -10]
  });
  newDealPlaceResultMarker = L.marker([lat, lng], {
    icon,
    keyboard: false,
    title: label || 'Search result',
    zIndexOffset: 1600
  }).addTo(state.map);
  newDealPlaceResultMarker.on('click', event => {
    if (!state.directions.active) return;
    L.DomEvent.stopPropagation(event);
    handleDirectionsPoint(event.latlng, label || 'Search result');
  });
  if (label) newDealPlaceResultMarker.bindTooltip(label, { direction: 'top', offset: [0, -12] });
}

function renderNewDealPlaceSuggestions(features) {
  const box = document.getElementById('newDealPlaceSuggestions');
  if (!box) return;
  newDealPlaceSuggestions = Array.isArray(features) ? features.slice(0, 8) : [];
  newDealPlaceActiveIndex = -1;
  box.innerHTML = '';
  newDealPlaceSuggestions.forEach((feature, index) => {
    const label = newDealPlaceLabel(feature);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'new-deal-place-suggestion';
    btn.setAttribute('role', 'option');
    btn.innerHTML = `<span class="new-deal-place-suggestion-main"></span><span class="new-deal-place-suggestion-detail"></span>`;
    btn.querySelector('.new-deal-place-suggestion-main').textContent = label.main;
    btn.querySelector('.new-deal-place-suggestion-detail').textContent = label.detail;
    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.addEventListener('click', () => selectNewDealPlaceSuggestion(index));
    box.appendChild(btn);
  });
  box.classList.toggle('open', newDealPlaceSuggestions.length > 0);
}

function setNewDealPlaceActiveIndex(index) {
  const box = document.getElementById('newDealPlaceSuggestions');
  if (!box || !newDealPlaceSuggestions.length) return;
  newDealPlaceActiveIndex = Math.max(0, Math.min(index, newDealPlaceSuggestions.length - 1));
  [...box.querySelectorAll('.new-deal-place-suggestion')].forEach((el, i) => el.classList.toggle('active', i === newDealPlaceActiveIndex));
  box.querySelectorAll('.new-deal-place-suggestion')[newDealPlaceActiveIndex]?.scrollIntoView({ block: 'nearest' });
}

function newDealSearchLocationParams(params) {
  const center = state.map?.getCenter?.();
  if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
    // ArcGIS uses x,y order for location; Photon uses separate lon/lat params.
    params.center = center;
  }
  return params;
}

async function fetchArcGisAddressCandidates(q, signal) {
  // Numeric-leading input is treated as an address search, not a POI/name search.
  // Use findAddressCandidates directly so a typed house number can surface the
  // complete address instead of only a street-name autocomplete collection.
  const params = new URLSearchParams({
    f: 'json',
    SingleLine: q,
    maxLocations: '8',
    countryCode: 'USA',
    outFields: 'Match_addr,Addr_type,City,Region,Postal,StAddr',
    forStorage: 'false',
    locationType: 'rooftop'
  });
  const center = state.map?.getCenter?.();
  const zoom = Number(state.map?.getZoom?.());
  // Strong local bias when the user has intentionally zoomed into a market.
  // At a very broad zoom, do not bias so an exact typed address is not suppressed.
  if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng) && Number.isFinite(zoom) && zoom >= 8) {
    params.set('location', `${center.lng},${center.lat}`);
  }
  const response = await fetch(`${NEW_DEAL_ADDRESS_FIND_URL}?${params.toString()}`, {
    signal,
    headers: { Accept: 'application/json' }
  });
  if (!response.ok) throw new Error(`Address service returned ${response.status}`);
  const data = await response.json();
  if (data?.error) throw new Error(data.error.message || 'Address lookup failed');
  const candidates = Array.isArray(data?.candidates) ? data.candidates : [];
  return candidates
    .filter(c => Number.isFinite(Number(c?.location?.y)) && Number.isFinite(Number(c?.location?.x)))
    .map(c => ({
      provider: 'arcgis-candidate',
      text: String(c.address || c?.attributes?.Match_addr || q),
      query: q,
      score: Number(c.score || 0),
      lat: Number(c.location.y),
      lng: Number(c.location.x),
      addrType: String(c?.attributes?.Addr_type || ''),
      city: String(c?.attributes?.City || ''),
      region: String(c?.attributes?.Region || ''),
      postal: String(c?.attributes?.Postal || '')
    }))
    .sort((a, b) => b.score - a.score);
}

async function fetchPhotonPlaceSuggestions(q, signal) {
  const params = new URLSearchParams({ q, limit: '8', lang: 'en' });
  const center = state.map?.getCenter?.();
  if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
    params.set('lat', String(center.lat));
    params.set('lon', String(center.lng));
    params.set('zoom', String(Math.max(7, Math.min(16, state.map.getZoom?.() || 9))));
    params.set('location_bias_scale', '0.25');
  }
  const response = await fetch(`${NEW_DEAL_PLACE_SEARCH_URL}?${params.toString()}`, {
    signal,
    headers: { Accept: 'application/json' }
  });
  if (!response.ok) throw new Error(`Place service returned ${response.status}`);
  const data = await response.json();
  return (data?.features || []).filter(f => Array.isArray(f?.geometry?.coordinates)
    && Number.isFinite(Number(f.geometry.coordinates[0]))
    && Number.isFinite(Number(f.geometry.coordinates[1])));
}

async function fetchNewDealPlaceSuggestions() {
  const input = document.getElementById('newDealPlaceSearch');
  const status = document.getElementById('newDealPlaceSearchStatus');
  const q = String(input?.value || '').trim();
  if (q.length < 3) {
    clearNewDealPlaceSuggestions();
    if (status) status.textContent = q ? 'Type at least 3 characters.' : '';
    return;
  }
  if (newDealPlaceSearchAbort) newDealPlaceSearchAbort.abort();
  newDealPlaceSearchAbort = new AbortController();
  if (status) { status.textContent = isNewDealAddressQuery(q) ? 'Searching addresses…' : 'Searching nearby places…'; status.classList.remove('error'); }
  try {
    let suggestions;
    if (isNewDealAddressQuery(q)) {
      // Numeric-leading queries use ArcGIS World Geocoding, which has much
      // broader US street-address coverage than the OSM/Photon place index.
      suggestions = await fetchArcGisAddressCandidates(q, newDealPlaceSearchAbort.signal);
      // Fall back to Photon only if ArcGIS returns no usable address candidates.
      if (!suggestions.length) suggestions = await fetchPhotonPlaceSuggestions(q, newDealPlaceSearchAbort.signal);
    } else {
      suggestions = await fetchPhotonPlaceSuggestions(q, newDealPlaceSearchAbort.signal);
    }
    renderNewDealPlaceSuggestions(suggestions);
    if (status) status.textContent = suggestions.length
      ? `${suggestions.length} ${isNewDealAddressQuery(q) ? 'address' : 'nearby place'} suggestion${suggestions.length === 1 ? '' : 's'}`
      : 'No matching locations found.';
  } catch (err) {
    if (err?.name === 'AbortError') return;
    console.error('New Deal place search failed', err);
    clearNewDealPlaceSuggestions();
    if (status) { status.textContent = 'Place search is temporarily unavailable.'; status.classList.add('error'); }
  }
}

async function resolveArcGisAddressSuggestion(feature) {
  const params = new URLSearchParams({
    f: 'json',
    SingleLine: feature.text || feature.query || '',
    magicKey: feature.magicKey || '',
    maxLocations: '1',
    outFields: 'Match_addr,Addr_type,City,Region,Postal',
    countryCode: 'USA',
    forStorage: 'false'
  });
  const center = state.map?.getCenter?.();
  if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng)) params.set('location', `${center.lng},${center.lat}`);
  const response = await fetch(`${NEW_DEAL_ADDRESS_FIND_URL}?${params.toString()}`, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Address service returned ${response.status}`);
  const data = await response.json();
  if (data?.error) throw new Error(data.error.message || 'Address lookup failed');
  const c = data?.candidates?.[0];
  const lat = Number(c?.location?.y), lng = Number(c?.location?.x);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) throw new Error('No coordinates returned for this address');
  return { lat, lng, label: String(c.address || feature.text || 'Address') };
}

async function selectNewDealPlaceSuggestion(index) {
  const feature = newDealPlaceSuggestions[index];
  if (!feature) return;
  const input = document.getElementById('newDealPlaceSearch');
  const status = document.getElementById('newDealPlaceSearchStatus');
  if (state.newDealsAddMode) setNewDealAddMode(false);

  try {
    let lat, lng, markerLabel, inputLabel;
    if (feature.provider === 'arcgis-candidate') {
      lat = Number(feature.lat); lng = Number(feature.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) throw new Error('No coordinates returned for this address');
      markerLabel = String(feature.text || feature.query || 'Address');
      inputLabel = markerLabel;
    } else if (feature.provider === 'arcgis') {
      if (status) { status.textContent = 'Locating address…'; status.classList.remove('error'); }
      const resolved = await resolveArcGisAddressSuggestion(feature);
      lat = resolved.lat; lng = resolved.lng; markerLabel = resolved.label; inputLabel = resolved.label;
    } else {
      const coords = feature.geometry?.coordinates || [];
      lng = Number(coords[0]); lat = Number(coords[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      const label = newDealPlaceLabel(feature);
      markerLabel = label.detail ? `${label.main}, ${label.detail}` : label.main;
      inputLabel = markerLabel;
    }
    if (input) input.value = inputLabel;
    clearNewDealPlaceSuggestions();
    showNewDealPlaceResultMarker(lat, lng, markerLabel);
    state.map?.flyTo([lat, lng], (feature.provider === 'arcgis' || feature.provider === 'arcgis-candidate') ? 18 : (newDealPlaceIsAddress(feature) ? 18 : 17), { animate: true, duration: 0.9 });
    if (status) { status.textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)}`; status.classList.remove('error'); }
  } catch (err) {
    console.error('New Deal selected location could not be resolved', err);
    if (status) { status.textContent = 'That location could not be resolved. Try adding the city or ZIP code.'; status.classList.add('error'); }
  }
}

function scheduleNewDealPlaceSuggestions() {
  clearTimeout(newDealPlaceSearchTimer);
  newDealPlaceSearchTimer = setTimeout(fetchNewDealPlaceSuggestions, 350);
}

function parseNewDealCoordinateSearch(rawValue) {
  const raw=String(rawValue||'').trim(); if(!raw)return null;
  const decimal=raw.match(/^\s*([+-]?\d{1,2}(?:\.\d+)?)\s*[,; ]+\s*([+-]?\d{1,3}(?:\.\d+)?)\s*$/);
  if(decimal){const lat=Number(decimal[1]),lng=Number(decimal[2]);if(Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180)return{lat,lng};}
  const normalized=raw.replace(/[º˚]/g,'°').replace(/[′’]/g,"'").replace(/[″”]/g,'"').toUpperCase();
  const re=/(\d{1,3}(?:\.\d+)?)\s*(?:°|D)?\s*(\d{1,2}(?:\.\d+)?)?\s*(?:'|M)?\s*(\d{1,2}(?:\.\d+)?)?\s*(?:"|S)?\s*([NSEW])/g;
  const parts=[];let m;while((m=re.exec(normalized))!==null){const deg=Number(m[1]),min=Number(m[2]||0),sec=Number(m[3]||0),hemi=m[4];if(![deg,min,sec].every(Number.isFinite)||min>=60||sec>=60)return null;let value=deg+min/60+sec/3600;if(hemi==='S'||hemi==='W')value*=-1;parts.push({value,hemi});}
  if(parts.length!==2)return null;const latPart=parts.find(p=>p.hemi==='N'||p.hemi==='S'),lngPart=parts.find(p=>p.hemi==='E'||p.hemi==='W');if(!latPart||!lngPart||Math.abs(latPart.value)>90||Math.abs(lngPart.value)>180)return null;return{lat:latPart.value,lng:lngPart.value};
}

function navigateToNewDealCoordinates() {
  const input=document.getElementById('newDealCoordinateSearch'),status=document.getElementById('newDealCoordinateSearchStatus'),parsed=parseNewDealCoordinateSearch(input?.value);
  if(!parsed){if(status){status.textContent='Enter latitude / longitude in DMS or decimal format.';status.classList.add('error');}input?.focus();return;}
  if(status){status.textContent=`${parsed.lat.toFixed(6)}, ${parsed.lng.toFixed(6)}`;status.classList.remove('error');}
  if(state.newDealsAddMode || state.newDealsAddCategoryChooserOpen)setNewDealAddMode(false);
  showNewDealPlaceResultMarker(parsed.lat, parsed.lng, `Coordinates: ${parsed.lat.toFixed(6)}, ${parsed.lng.toFixed(6)}`);
  state.map?.flyTo([parsed.lat,parsed.lng],17,{animate:true,duration:0.9});
}

function exportPrivateDealCategoryKml(category) {
  const normalizedCategory = newDealCategory({ category });
  const categoryName = newDealCategoryPluralLabel(normalizedCategory);
  const categorySingular = newDealCategoryLabel(normalizedCategory);
  const filename = normalizedCategory === NEW_DEAL_CATEGORY.COLD_LEAD
    ? 'Cold_Deals.kml'
    : (normalizedCategory === NEW_DEAL_CATEGORY.DEAD_DEAL
      ? 'Dead_Deals.kml'
      : (normalizedCategory === NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL ? 'Greenfoldered_Deals.kml' : 'New_Deals.kml'));
  const styleId = normalizedCategory === NEW_DEAL_CATEGORY.COLD_LEAD
    ? 'coldDealStyle'
    : (normalizedCategory === NEW_DEAL_CATEGORY.DEAD_DEAL
      ? 'deadDealStyle'
      : (normalizedCategory === NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL ? 'greenfolderedDealStyle' : 'newDealStyle'));
  const iconName = normalizedCategory === NEW_DEAL_CATEGORY.COLD_LEAD
    ? 'blu-circle.png'
    : (normalizedCategory === NEW_DEAL_CATEGORY.DEAD_DEAL
      ? 'red-circle.png'
      : (normalizedCategory === NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL ? 'grn-circle.png' : 'orange-circle.png'));
  const deals = (state.newDeals || []).filter(deal => newDealCategory(deal) === normalizedCategory);
  if (!deals.length) {
    alert(`There are no ${categoryName} to export.`);
    return;
  }
  const features = deals.map(deal => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [Number(deal.lng), Number(deal.lat)] },
    properties: deal
  }));
  const styleBlocks = `<Style id="${styleId}"><IconStyle><scale>1.0</scale><Icon><href>https://maps.google.com/mapfiles/kml/paddle/${iconName}</href></Icon></IconStyle></Style>`;
  const kml = buildKmlDocument({
    documentName: `Gulf Coast ${categoryName}`,
    folderName: categoryName,
    features,
    styleBlocks,
    placemarkOptions: feature => {
      const p = feature.properties || {};
      const description = [
        `<div><b>Coordinates:</b> ${Number(p.lat).toFixed(5)}, ${Number(p.lng).toFixed(5)}</div>`,
        `<div><b>Category:</b> ${categorySingular}</div>`,
        `<div><b>City:</b> ${escapeHtml(p.city || '-')}</div>`,
        `<div><b>Submarket:</b> ${escapeHtml(p.submarket || 'Outside submarket boundary')}</div>`
      ].join('');
      return { name: p.name || categorySingular, description, styleUrl: `#${styleId}` };
    }
  });
  downloadKml(filename, kml);
}

function exportNewDealsKml() { exportPrivateDealCategoryKml(NEW_DEAL_CATEGORY.NEW_DEAL); }
function exportColdDealsKml() { exportPrivateDealCategoryKml(NEW_DEAL_CATEGORY.COLD_LEAD); }
function exportDeadDealsKml() { exportPrivateDealCategoryKml(NEW_DEAL_CATEGORY.DEAD_DEAL); }
function exportGreenfolderedDealsKml() { exportPrivateDealCategoryKml(NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL); }

function downloadBlob(filename, blob) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvEscape(value) {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function rowsToCsv(rows) {
  return (rows || []).map(row => (row || []).map(csvEscape).join(',')).join('\n');
}

function escapeXml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeKmlCdata(text) {
  return String(text ?? '').replace(/\]\]>/g, ']]]]><![CDATA[>');
}

function hexToKmlColor(hex, alpha = 'ff') {
  const clean = String(hex || '').replace('#', '').trim();
  if (clean.length !== 6) return `${alpha}ffffff`;
  return `${alpha}${clean.slice(4, 6)}${clean.slice(2, 4)}${clean.slice(0, 2)}`.toLowerCase();
}

function ringToKmlCoordinates(ring) {
  if (!Array.isArray(ring) || !ring.length) return '';
  const coords = ring.map(pt => `${Number(pt[0])},${Number(pt[1])},0`);
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (!last || first[0] !== last[0] || first[1] !== last[1]) coords.push(`${Number(first[0])},${Number(first[1])},0`);
  return coords.join(' ');
}

function geometryToKml(geometry) {
  if (!geometry) return '';
  if (geometry.type === 'Polygon') {
    const rings = geometry.coordinates || [];
    if (!rings.length) return '';
    const outer = `<outerBoundaryIs><LinearRing><coordinates>${ringToKmlCoordinates(rings[0])}</coordinates></LinearRing></outerBoundaryIs>`;
    const holes = rings.slice(1).map(ring => `<innerBoundaryIs><LinearRing><coordinates>${ringToKmlCoordinates(ring)}</coordinates></LinearRing></innerBoundaryIs>`).join('');
    return `<Polygon><altitudeMode>clampToGround</altitudeMode>${outer}${holes}</Polygon>`;
  }
  if (geometry.type === 'MultiPolygon') {
    return `<MultiGeometry>${(geometry.coordinates || []).map(poly => geometryToKml({ type: 'Polygon', coordinates: poly })).join('')}</MultiGeometry>`;
  }
  if (geometry.type === 'Point') {
    const c = geometry.coordinates || [];
    if (c.length < 2) return '';
    return `<Point><coordinates>${Number(c[0])},${Number(c[1])},0</coordinates></Point>`;
  }
  if (geometry.type === 'LineString') {
    const c = geometry.coordinates || [];
    if (!c.length) return '';
    return `<LineString><tessellate>1</tessellate><coordinates>${c.map(pt => `${Number(pt[0])},${Number(pt[1])},0`).join(' ')}</coordinates></LineString>`;
  }
  return '';
}

function featureToPlacemark(feature, opts = {}) {
  const p = feature.properties || {};
  const name = opts.name || p.DisplayName || p.Subdivision || p.Builder || p.Name || 'Unnamed';
  const description = opts.description || '';
  const styleUrl = opts.styleUrl || '#atlasStyle';
  const geometry = geometryToKml(feature.geometry);
  if (!geometry) return '';
  return `
    <Placemark>
      <name>${escapeXml(name)}</name>
      <description><![CDATA[${escapeKmlCdata(description)}]]></description>
      <styleUrl>${styleUrl}</styleUrl>
      ${geometry}
    </Placemark>`;
}

function buildKmlDocument({ documentName, folderName, features, placemarkOptions, styleBlocks, folderXml }) {
  const placemarks = (features || []).map(feature => featureToPlacemark(feature, typeof placemarkOptions === 'function' ? placemarkOptions(feature) : placemarkOptions)).filter(Boolean).join('');
  const body = folderXml || `
    <Folder>
      <name>${escapeXml(folderName)}</name>
      ${placemarks}
    </Folder>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${escapeXml(documentName)}</name>
    <open>1</open>
    ${styleBlocks || ''}
    ${body}
  </Document>
</kml>`;
}

function downloadKml(filename, kmlText) {
  downloadBlob(filename, new Blob([kmlText], { type: 'application/vnd.google-earth.kml+xml;charset=utf-8' }));
}

const KML_ICON_BASE = 'https://maps.google.com/mapfiles/kml/paddle';

const BUILDER_KML_STYLES = {
  'builder-lennar': { color: '#2563eb', label: 'Lennar Homes', icon: 'blue-circle.png' },
  'builder-drhorton': { color: '#dc2626', label: 'D.R. Horton', icon: 'red-circle.png' },
  'builder-adams': { color: '#16a34a', label: 'Adams Homes', icon: 'grn-circle.png' },
  'builder-dsld': { color: '#7c3aed', label: 'DSLD Homes', icon: 'purple-circle.png' },
  'builder-holiday': { color: '#111827', label: 'Holiday Builders', icon: 'wht-circle.png' },
  'builder-meritage': { color: '#facc15', label: 'Meritage Homes', icon: 'ylw-circle.png' },
  'builder-maronda': { color: '#92400e', label: 'Maronda Homes', icon: 'orange-circle.png' },
  'builder-century': { color: '#7f1d1d', label: 'Century Complete', icon: 'pink-circle.png' },
  'builder-valor': { color: '#ec4899', label: 'Valor Homes', icon: 'ltblu-circle.png' },
  'builder-other': { color: '#f97316', label: 'Other', icon: 'orange-circle.png' }
};

const BUILDER_COLOR_CLASSES = [
  'builder-lennar',
  'builder-drhorton',
  'builder-adams',
  'builder-dsld',
  'builder-holiday',
  'builder-meritage',
  'builder-maronda',
  'builder-century',
  'builder-valor'
];

function hashStringToInt(value) {
  let hash = 0;
  const text = String(value || '');
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function builderKmlStyleClass(builder) {
  const cls = builderColorClass(builder);
  return BUILDER_KML_STYLES[cls] ? cls : 'builder-other';
}

function builderKmlStyleId(builder) {
  return `#${builderKmlStyleClass(builder)}`;
}

function builderKmlStyleBlocks() {
  return Object.entries(BUILDER_KML_STYLES).map(([styleId, cfg]) => `
    <Style id="${styleId}">
      <IconStyle>
        <scale>1.10</scale>
        <Icon><href>${KML_ICON_BASE}/${cfg.icon}</href></Icon>
      </IconStyle>
      <LabelStyle><scale>0.0</scale></LabelStyle>
    </Style>`).join('');
}

async function exportSubmarketOutlinesKml() {
  if (!state.features.length) {
    alert('Submarket data is still loading. Please try again in a moment.');
    return;
  }
  const styleBlocks = Object.entries(hubBaseColors).map(([hub, hex], index) => {
    const styleId = `hubStyle${index}`;
    return `
    <Style id="${styleId}">
      <LineStyle><color>${hexToKmlColor(hex)}</color><width>2</width></LineStyle>
      <PolyStyle><fill>0</fill><outline>1</outline></PolyStyle>
    </Style>`;
  }).join('') + `
    <Style id="hubStyleDefault">
      <LineStyle><color>${hexToKmlColor('#a7a7a7')}</color><width>2</width></LineStyle>
      <PolyStyle><fill>0</fill><outline>1</outline></PolyStyle>
    </Style>`;
  const hubStyleId = hub => {
    const idx = Object.keys(hubBaseColors).indexOf(hub);
    return idx >= 0 ? `#hubStyle${idx}` : '#hubStyleDefault';
  };
  const kml = buildKmlDocument({
    documentName: 'Gulf Coast Submarket Outlines',
    folderName: 'Submarket Outlines',
    features: state.features,
    styleBlocks,
    placemarkOptions: feature => {
      const p = feature.properties || {};
      const lines = [
        `<div><b>Submarket:</b> ${escapeXml(p.DisplayName || '')}</div>`,
        `<div><b>Submarket ID:</b> ${escapeXml(p.SubmarketID || '')}</div>`,
        `<div><b>Hub:</b> ${escapeXml(p.Hub || '')}</div>`,
        `<div><b>Acres:</b> ${escapeXml(fmt(Math.round(Number(p.Acres || 0))))}</div>`,
        `<div><b>Area Sq Mi:</b> ${escapeXml(fmtOne(p.AreaSqMi))}</div>`
      ].join('');
      return { name: p.DisplayName, description: `<div>${lines}</div>`, styleUrl: hubStyleId(p.Hub) };
    }
  });
  downloadKml('gulf_coast_submarket_outlines.kml', kml);
}

async function exportSubmarketNumbersKml() {
  if (!state.features.length) {
    alert('Submarket data is still loading. Please try again in a moment.');
    return;
  }
  const numberedFeatures = state.features
    .map(feature => {
      const number = submarketNumberForFeature(feature);
      const anchor = submarketNumberAnchorForFeature(feature, null);
      const p = feature.properties || {};
      if (number === null || number === undefined || !anchor) return null;
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [anchor.lng, anchor.lat] },
        properties: { ...p, Number: number }
      };
    })
    .filter(Boolean);

  const styleBlocks = `
    <Style id="numberStyle">
      <IconStyle><scale>0.9</scale><Icon><href>http://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href></Icon></IconStyle>
      <LabelStyle><scale>1.25</scale></LabelStyle>
    </Style>`;

  const kml = buildKmlDocument({
    documentName: 'Gulf Coast Submarket Numbers',
    folderName: 'Submarket Numbers',
    features: numberedFeatures,
    styleBlocks,
    placemarkOptions: feature => {
      const p = feature.properties || {};
      const lines = [
        `<div><b>Submarket:</b> ${escapeXml(p.DisplayName || '')}</div>`,
        `<div><b>Submarket ID:</b> ${escapeXml(p.SubmarketID || '')}</div>`,
        `<div><b>Hub:</b> ${escapeXml(p.Hub || '')}</div>`,
        `<div><b>Number:</b> ${escapeXml(p.Number || '')}</div>`
      ].join('');
      return { name: String(p.Number || ''), description: `<div>${lines}</div>`, styleUrl: '#numberStyle' };
    }
  });
  downloadKml('gulf_coast_submarket_numbers.kml', kml);
}




function builderFolderSortKey(builderName) {
  const name = displayBuilderName(builderName || '?');
  if (/^lennar/i.test(name)) return `0_${name}`;
  return `1_${name.toLowerCase()}`;
}

function buildBuilderSubdivisionsKml(features) {
  const styleBlocks = builderKmlStyleBlocks();
  const placemarks = (features || []).map(feature => {
    const p = feature.properties || {};
    const primaryBuilder = primaryBuilderForFeature(feature);
    const builderClass = builderColorClass(primaryBuilder);
    const styleInfo = BUILDER_KML_STYLES[builderClass] || BUILDER_KML_STYLES['builder-other'];
    const priceText = builderRangeText(p.PriceMin, p.PriceMax, 'money');
    const sizeText = builderRangeText(p.UnitSizeMin, p.UnitSizeMax, 'number');
    const schoolElementary = formatSchoolRatingLabel(p.SchoolElementary);
    const schoolMiddle = formatSchoolRatingLabel(p.SchoolMiddle);
    const schoolHigh = formatSchoolRatingLabel(p.SchoolHigh);
    const lines = [
      `<div><b>Builder:</b> ${escapeXml(displayBuilderList(p.Builder || primaryBuilder) || primaryBuilder)}</div>`,
      `<div><b>Style Class:</b> ${escapeXml(builderClass)}</div>`,
      `<div><b>Color:</b> ${escapeXml(styleInfo.color)}</div>`,
      `<div><b>Status:</b> ${escapeXml(p.Status || '')}</div>`,
      `<div><b>Product:</b> ${escapeXml(p.ProductStyle || '')}</div>`,
      `<div><b>Price:</b> ${escapeXml(priceText)}</div>`,
      `<div><b>Square Foot:</b> ${escapeXml(sizeText)}</div>`,
      `<div><b>Elementary:</b> ${escapeXml(schoolElementary)}</div>`,
      `<div><b>Middle:</b> ${escapeXml(schoolMiddle)}</div>`,
      `<div><b>High:</b> ${escapeXml(schoolHigh)}</div>`,
      `<div><b>Submarket:</b> ${escapeXml(p.SubmarketName || '')}</div>`,
      `<div><b>Hub:</b> ${escapeXml(p.Hub || '')}</div>`,
      `<div><b>City:</b> ${escapeXml(p.City || '')}</div>`,
      `<div><b>Source:</b> ${escapeXml(p.Source || '')}</div>`
    ].join('');
    return featureToPlacemark(feature, { name: p.Subdivision || p.Builder || 'Builder Subdivision', description: `<div>${lines}</div>`, styleUrl: builderKmlStyleId(primaryBuilder) });
  }).filter(Boolean).join('');

  return buildKmlDocument({
    documentName: 'Gulf Coast Builder Subdivisions',
    folderName: 'Builder Subdivisions',
    features: [],
    styleBlocks,
    folderXml: `
    <Folder>
      <name>Builder Subdivisions</name>
      ${placemarks}
    </Folder>`
  });
}

async function ensureBuildersLoaded() {
  if (state.buildersLoaded) return true;
  if (!state.buildersLoadPromise) {
    state.buildersLoadPromise = loadBuilders(false).finally(() => {
      state.buildersLoadPromise = null;
    });
  }
  await state.buildersLoadPromise;
  return state.buildersLoaded;
}


async function getBuilderSubdivisionExportFeatures() {
  try {
    const response = await fetch('data/builder_subdivisions.geojson', { cache: 'no-store' });
    if (response.ok) {
      const data = await response.json();
      if (data && Array.isArray(data.features) && data.features.length) {
        return data.features;
      }
    }
  } catch (err) {
    console.warn('Builder export source fetch failed, falling back to in-memory layer if available.', err);
  }
  return Array.isArray(state.builders) ? state.builders : [];
}

async function exportBuilderSubdivisionsKml() {
  const filename = 'gulf_coast_builder_subdivisions_styled.kml';
  const staticKmlPath = 'data/gulf_coast_builder_subdivisions_styled.kml';
  try {
    const directLink = document.createElement('a');
    directLink.href = staticKmlPath;
    directLink.download = filename;
    directLink.rel = 'noopener';
    directLink.style.display = 'none';
    document.body.appendChild(directLink);
    directLink.click();
    directLink.remove();
    return;
  } catch (directErr) {
    console.warn('Direct builder KML download failed, falling back to fetched content.', directErr);
  }

  try {
    const response = await fetch(staticKmlPath, { cache: 'no-store' });
    if (response.ok) {
      const kml = await response.text();
      if (kml && kml.trim()) {
        downloadKml(filename, kml);
        return;
      }
    }
    throw new Error(`Static KML unavailable at ${staticKmlPath}`);
  } catch (staticErr) {
    console.warn('Static builder KML fetch failed, rebuilding from source features.', staticErr);
  }

  try {
    let features = [];
    if (Array.isArray(state.builders) && state.builders.length) {
      features = state.builders;
    } else {
      features = await getBuilderSubdivisionExportFeatures();
    }
    if (!features.length) {
      await ensureBuildersLoaded();
      features = Array.isArray(state.builders) ? state.builders : [];
    }
    if (!features.length) {
      throw new Error('No builder subdivision features available');
    }
    const kml = buildBuilderSubdivisionsKml(features);
    if (!kml || !kml.trim()) {
      throw new Error('Builder KML generation returned empty output');
    }
    downloadKml(filename, kml);
  } catch (err) {
    console.error('Builder subdivision export failed.', err);
    alert('Builder subdivision export failed. Please refresh the page and try again.');
  }
}

function colorForIncome(v) {

  if (!v || Number.isNaN(Number(v))) return '#e5e7eb';
  if (v >= 100000) return '#064e3b';
  if (v >= 85000) return '#047857';
  if (v >= 70000) return '#10b981';
  if (v >= 55000) return '#a7f3d0';
  return '#d1fae5';
}

function colorForPopGrowth(v) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return '#e5e7eb';
  if (v >= 40) return '#7c2d12';
  if (v >= 20) return '#ea580c';
  if (v >= 10) return '#fb923c';
  if (v >= 0) return '#fed7aa';
  return '#cbd5e1';
}

function colorForPopulation(v) {
  if (!v || Number.isNaN(Number(v))) return '#e5e7eb';
  if (v >= 100000) return '#1e3a8a';
  if (v >= 60000) return '#2563eb';
  if (v >= 30000) return '#60a5fa';
  if (v >= 10000) return '#bfdbfe';
  return '#dbeafe';
}

function renderDemographicsCard(demo) {
  if (!demo) return `<div class="demo-card"><b>Demographics</b><br>No Census overlap record found for this submarket.</div>`;
  const c = demo.current || {};
  return `<div class="demo-card">
    <div class="demo-head"><b>Demographics</b><span>ACS 2020-2024 Current Estimate</span></div>
    <div class="demo-grid">
      <div><span>Population</span><b>${fmt(c.population)}</b><small>current estimate</small></div>
      <div><span>Households</span><b>${fmt(c.households)}</b><small>current estimate</small></div>
      <div><span>Median Income</span><b>${fmtMoney(c.median_household_income)}</b><small>current estimate</small></div>
      <div><span>Median Age</span><b>${fmtOne(c.median_age)}</b><small>current estimate</small></div>
      <div><span>Owner Occupancy</span><b>${fmtPct(c.owner_occupancy_pct)}</b><small>current estimate</small></div>
      <div><span>Bachelor's+</span><b>${fmtPct(c.bachelors_plus_pct)}</b><small>current estimate</small></div>
    </div>
    <div class="demo-note">Current values use ACS 2020-2024 5-Year block-group estimates area-weighted to custom KML boundaries. Forecast values are temporarily hidden pending a separate calibrated forecast model.</div>
  </div>`;
}

function colorForRetailDensity(density) {
  if (density === null || density === undefined || Number.isNaN(density) || density <= 0) return '#e5e7eb';
  if (density >= 4) return '#0f766e';
  if (density >= 2) return '#14b8a6';
  if (density >= 1) return '#5eead4';
  return '#ccfbf1';
}

function colorForLifestyleDensity(density) {
  if (density === null || density === undefined || Number.isNaN(density) || density <= 0) return '#e5e7eb';
  if (density >= 4) return '#9a3412';
  if (density >= 2) return '#ea580c';
  if (density >= 1) return '#fb923c';
  return '#fed7aa';
}

function normBrand(value) {
  return String(value || '').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();
}

function poiCategory(tags) {
  const amenity = tags.amenity || '';
  const shop = tags.shop || '';
  if (['restaurant','fast_food','cafe','food_court','ice_cream','bar','pub'].includes(amenity)) return 'Restaurant';
  if (['supermarket','grocery','wholesale','warehouse'].includes(shop)) return 'Grocery';
  if (shop === 'convenience') return 'Convenience';
  if (amenity === 'pharmacy' || shop === 'chemist' || shop === 'pharmacy') return 'Retail';
  if (shop === 'mall') return 'Shopping Center';
  if (shop) return 'Retail';
  return 'Other';
}

function poiSubcategory(tags) {
  return tags.amenity || tags.shop || 'poi';
}

function isNationalBrand(tags) {
  const brand = normBrand(tags.brand || tags.name || '');
  return tierOneBrands.some(b => brand === normBrand(b) || brand.includes(normBrand(b)));
}

function poiIcon(category) {
  const klass = category === 'Restaurant' ? 'poi-restaurant' : category === 'Grocery' ? 'poi-grocery' : category === 'Convenience' ? 'poi-convenience' : category === 'Shopping Center' ? 'poi-shopping' : 'poi-retail';
  const label = category === 'Restaurant' ? 'D' : category === 'Grocery' ? 'G' : category === 'Convenience' ? 'C' : category === 'Shopping Center' ? 'S' : 'R';
  return L.divIcon({ className: '', html: `<div class="poi-marker ${klass}">${label}</div>`, iconSize: [20,20], iconAnchor: [10,10], popupAnchor: [0,-10] });
}

function assignPoiToSubmarket(poi) {
  const coords = poi.geometry.coordinates;
  const match = state.features.find(f => pointInFeature(coords, f));
  if (match) {
    poi.properties.SubmarketID = match.properties.SubmarketID;
    poi.properties.SubmarketName = match.properties.DisplayName;
    poi.properties.Hub = match.properties.Hub;
  } else {
    poi.properties.SubmarketID = '';
    poi.properties.SubmarketName = '';
    poi.properties.Hub = '';
  }
}

function activeRetailPOIs() {
  return state.pois.filter(passesRetailFilter);
}

function normalizeRetailSearchText(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function retailSearchText(feature) {
  const p = feature.properties || {};
  return [p.Name, p.Brand, p.Category, p.Subcategory, p.City, p.State]
    .filter(Boolean)
    .map(normalizeRetailSearchText)
    .join(' ');
}

function passesRetailFilter(feature) {
  const p = feature.properties || {};
  const c = p.Category || '';
  const filters = state.retailFilters || {};
  const categoryMatch =
    (c === 'Restaurant' && filters.Restaurant) ||
    (c === 'Grocery' && filters.Grocery) ||
    (c === 'Retail' && filters.Retail) ||
    (c === 'Shopping Center' && filters.Retail) ||
    (c === 'Convenience' && filters.Convenience);
  if (!categoryMatch) return false;
  if (filters.NationalBrandsOnly && !p.NationalBrand) return false;
  const query = normalizeRetailSearchText(state.retailSearchQuery);
  if (query && !retailSearchText(feature).includes(query)) return false;
  return true;
}

function retailSearchMatches() {
  const query = normalizeRetailSearchText(state.retailSearchQuery);
  if (!query || !state.poisLoaded) return [];
  return state.pois.filter(feature => {
    const p = feature.properties || {};
    const haystack = retailSearchText(feature);
    return haystack.includes(query) && (p.Category || '') !== 'Other';
  });
}


function retailSuggestionLabel(feature) {
  const p = feature.properties || {};
  return String(p.Brand || p.Name || '').trim() || 'Unnamed';
}

function retailSuggestionMatches(query) {
  const normalized = normalizeRetailSearchText(query);
  if (!normalized || normalized.length < 3 || !state.poisLoaded) return [];
  const seen = new Map();
  state.pois.forEach(feature => {
    const p = feature.properties || {};
    if ((p.Category || '') === 'Other') return;
    const label = retailSuggestionLabel(feature);
    const labelNorm = normalizeRetailSearchText(label);
    const nameNorm = normalizeRetailSearchText(p.Name || '');
    const brandNorm = normalizeRetailSearchText(p.Brand || '');
    const haystack = `${labelNorm} ${nameNorm} ${brandNorm}`.trim();
    if (!haystack.includes(normalized)) return;
    const key = labelNorm || nameNorm || brandNorm;
    if (!key || seen.has(key)) return;
    const count = state.pois.reduce((total, item) => {
      const ip = item.properties || {};
      if ((ip.Category || '') === 'Other') return total;
      const ilabel = normalizeRetailSearchText(retailSuggestionLabel(item));
      const iname = normalizeRetailSearchText(ip.Name || '');
      const ibrand = normalizeRetailSearchText(ip.Brand || '');
      return total + ((ilabel === key || iname === key || ibrand === key) ? 1 : 0);
    }, 0);
    seen.set(key, { label, count, feature });
  });
  return [...seen.values()]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, 8);
}

function renderRetailSearchSuggestions(query) {
  const box = document.getElementById('retailSearchSuggestions');
  if (!box) return;
  const normalized = normalizeRetailSearchText(query);
  if (!normalized || normalized.length < 3 || !state.poisLoaded) {
    box.innerHTML = '';
    box.classList.remove('active');
    return;
  }
  const suggestions = retailSuggestionMatches(query);
  if (!suggestions.length) {
    box.innerHTML = '<div class="retail-search-suggestion-empty">No matching stores or restaurants found.</div>';
    box.classList.add('active');
    return;
  }
  box.innerHTML = suggestions.map((item, index) => `
    <button type="button" class="retail-search-suggestion" data-retail-suggestion-index="${index}" role="option">
      <span class="retail-search-suggestion-name">${escapeHtml(item.label)}</span>
      <span class="retail-search-suggestion-meta">${item.count.toLocaleString()} location${item.count === 1 ? '' : 's'}</span>
    </button>`).join('');
  box.classList.add('active');
  box.querySelectorAll('.retail-search-suggestion').forEach(button => {
    button.addEventListener('click', () => {
      const idx = Number(button.dataset.retailSuggestionIndex);
      const chosen = suggestions[idx];
      if (!chosen) return;
      const input = document.getElementById('retailSearchInput');
      if (input) input.value = chosen.label;
      box.classList.remove('active');
      applyRetailSearch(chosen.label, true);
      if (input) input.focus();
    });
  });
}

function applyRetailSearch(query, fitMap = true) {
  if (!state.poisLoaded) return;
  const normalized = String(query || '').trim();
  state.retailSearchQuery = normalized;
  const input = document.getElementById('retailSearchInput');
  if (input && input.value !== normalized) input.value = normalized;
  const suggestions = document.getElementById('retailSearchSuggestions');
  if (suggestions) { suggestions.classList.remove('active'); suggestions.innerHTML = ''; }
  buildPOILayer();
  const toggle = document.getElementById('toggleRetail');
  if (toggle?.checked && state.poiLayer && !state.map.hasLayer(state.poiLayer)) state.poiLayer.addTo(state.map);
  const matches = retailSearchMatches().filter(passesRetailFilter);
  const status = document.getElementById('retailSearchStatus');
  const clearBtn = document.getElementById('retailSearchClear');
  if (clearBtn) clearBtn.disabled = !normalized;
  if (status) {
    if (!normalized) status.textContent = '';
    else if (!matches.length) status.textContent = `No matches for \"${normalized}\"`;
    else status.textContent = `${matches.length.toLocaleString()} match${matches.length === 1 ? '' : 'es'} for \"${normalized}\"`;
  }
  if (fitMap && normalized && matches.length && state.map) {
    const bounds = L.latLngBounds(matches.map(feature => [feature.geometry.coordinates[1], feature.geometry.coordinates[0]]));
    if (bounds.isValid()) state.map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }
  updateRetailFilterPanel();
  if (state.submarketLayer) state.submarketLayer.setStyle(styleFeature);
}

function clearRetailSearch() {
  state.retailSearchQuery = '';
  const input = document.getElementById('retailSearchInput');
  if (input) input.value = '';
  const status = document.getElementById('retailSearchStatus');
  if (status) status.textContent = '';
  const clearBtn = document.getElementById('retailSearchClear');
  if (clearBtn) clearBtn.disabled = true;
  const suggestions = document.getElementById('retailSearchSuggestions');
  if (suggestions) { suggestions.classList.remove('active'); suggestions.innerHTML = ''; }
  applyRetailFilters();
}

function retailSummaryForSubmarket(submarketID, areaSqMi) {
  const pois = activeRetailPOIs().filter(p => p.properties.SubmarketID === submarketID);
  return retailSummary(pois, areaSqMi);
}

function retailSummaryForFeatures(features) {
  const ids = new Set(features.map(f => f.properties.SubmarketID));
  const area = features.reduce((sum, f) => sum + Number(f.properties.AreaSqMi || 0), 0);
  return retailSummary(activeRetailPOIs().filter(p => ids.has(p.properties.SubmarketID)), area);
}

function retailSummary(pois, areaSqMi = 0) {
  const out = { total: pois.length, Restaurant: 0, Grocery: 0, Convenience: 0, Retail: 0, ShoppingCenter: 0, NationalBrands: 0, density: 0 };
  pois.forEach(p => {
    const c = p.properties.Category;
    if (c === 'Shopping Center') out.ShoppingCenter += 1;
    else if (out[c] !== undefined) out[c] += 1;
    if (p.properties.NationalBrand) out.NationalBrands += 1;
  });
  out.density = areaSqMi ? out.total / Number(areaSqMi) : 0;
  return out;
}

function renderRetailCard(summary) {
  if (!state.poisLoaded) return `<div class="retail-card"><b>Retail & Dining</b><br>Turn on Retail & Dining to load POIs.</div>`;
  const filtered = activeRetailPOIs().length !== state.pois.length;
  return `<div class="retail-card">
    <div class="retail-head"><b>Retail & Dining</b><span>${summary.total.toLocaleString()} visible POIs</span></div>
    ${filtered ? `<div class="retail-filter-note">Filtered from ${state.pois.length.toLocaleString()} total POIs</div>` : ''}
    <div class="retail-grid">
      <div><span>Restaurants</span><b>${summary.Restaurant.toLocaleString()}</b></div>
      <div><span>Grocery</span><b>${summary.Grocery.toLocaleString()}</b></div>
      <div><span>Retail</span><b>${summary.Retail.toLocaleString()}</b></div>
      <div><span>Convenience</span><b>${summary.Convenience.toLocaleString()}</b></div>
      <div><span>National Brands</span><b>${summary.NationalBrands.toLocaleString()}</b></div>
      <div><span>Shopping Centers</span><b>${summary.ShoppingCenter.toLocaleString()}</b></div>
    </div>
  </div>`;
}


function lifestyleCategory(tags = {}) {
  const amenity = String(tags.amenity || '').toLowerCase();
  const leisure = String(tags.leisure || '').toLowerCase();
  const sport = String(tags.sport || '').toLowerCase();
  const name = String(tags.name || tags.brand || '').toLowerCase();
  if (leisure === 'golf_course' || sport === 'golf' || name.includes('golf')) return 'Golf';
  if (sport === 'pickleball' || leisure === 'pickleball_court' || name.includes('pickleball')) return 'Pickleball';
  if (sport === 'tennis' || leisure === 'tennis_court' || (leisure === 'pitch' && sport === 'tennis') || name.includes('tennis')) return 'Tennis';
  if (amenity === 'fitness_centre' || amenity === 'gym' || name.includes('gym') || name.includes('fitness')) return 'Fitness';
  if (amenity === 'community_centre' || leisure === 'sports_centre' || name.includes('community center') || name.includes('sports center') || name.includes('recreation center')) return 'Center';
  return 'Other';
}

function lifestyleCategoryLabel(key) {
  return ({ Golf: 'Golf Courses', Tennis: 'Tennis Courts', Pickleball: 'Pickleball Courts', Fitness: 'Gyms / Fitness', Center: 'Sports / Community Centers', Other: 'Others / Unknown' })[key] || 'Others / Unknown';
}

function lifestyleIcon(category) {
  const cls = category === 'Golf' ? 'lifestyle-golf' : category === 'Tennis' ? 'lifestyle-tennis' : category === 'Pickleball' ? 'lifestyle-pickleball' : category === 'Fitness' ? 'lifestyle-fitness' : category === 'Center' ? 'lifestyle-center' : 'lifestyle-other';
  const label = category === 'Golf' ? 'G' : category === 'Tennis' ? 'T' : category === 'Pickleball' ? 'P' : category === 'Fitness' ? 'F' : category === 'Center' ? 'C' : 'O';
  return L.divIcon({ className: '', html: `<div class="lifestyle-marker ${cls}">${label}</div>`, iconSize: [20,20], iconAnchor: [10,10], popupAnchor: [0,-10] });
}

function lifestylePopupHtml(p) {
  return `<div class="lifestyle-popup"><h3>${escapeHtml(p.Name || 'Lifestyle Amenity')}</h3><p><b>Type:</b> ${escapeHtml(lifestyleCategoryLabel(p.LifestyleCategory))}</p><p><b>Subcategory:</b> ${escapeHtml(p.Subcategory || '—')}</p><p><b>Location:</b> ${escapeHtml([p.City, p.State].filter(Boolean).join(', ') || '—')}</p><p><b>Submarket:</b> ${escapeHtml(p.SubmarketName || 'Outside submarket boundary')}</p><p><b>Source:</b> ${escapeHtml(p.Source || 'OpenStreetMap')}</p></div>`;
}

function assignLifestyleToSubmarket(feature) {
  const coords = feature.geometry.coordinates;
  const match = state.features.find(f => pointInFeature(coords, f));
  if (match) {
    feature.properties.SubmarketID = match.properties.SubmarketID;
    feature.properties.SubmarketName = match.properties.DisplayName;
    feature.properties.Hub = match.properties.Hub;
  } else {
    feature.properties.SubmarketID = '';
    feature.properties.SubmarketName = '';
    feature.properties.Hub = '';
  }
}

function passesLifestyleFilter(feature) {
  const p = feature.properties || {};
  const filters = state.lifestyleFilters || {};
  return !!filters[p.LifestyleCategory || 'Other'];
}

function activeLifestyleAmenities() {
  return state.lifestyle.filter(passesLifestyleFilter);
}

function lifestyleSummary(pois, areaSqMi = 0) {
  const out = { total: pois.length, Golf: 0, Tennis: 0, Pickleball: 0, Fitness: 0, Center: 0, Other: 0, density: 0 };
  pois.forEach(p => {
    const key = p.properties.LifestyleCategory || 'Other';
    if (out[key] !== undefined) out[key] += 1;
  });
  out.density = areaSqMi ? out.total / Number(areaSqMi) : 0;
  return out;
}

function lifestyleSummaryForSubmarket(submarketID, areaSqMi) {
  return lifestyleSummary(activeLifestyleAmenities().filter(p => p.properties.SubmarketID === submarketID), areaSqMi);
}

function lifestyleSummaryForFeatures(features) {
  const ids = new Set(features.map(f => f.properties.SubmarketID));
  const area = features.reduce((sum, f) => sum + Number(f.properties.AreaSqMi || 0), 0);
  return lifestyleSummary(activeLifestyleAmenities().filter(p => ids.has(p.properties.SubmarketID)), area);
}

function renderLifestyleCard(summary) {
  if (!state.lifestyleLoaded) return `<div class="lifestyle-card"><b>Lifestyle & Amenities</b><br>Turn on the layer to load golf, tennis, pickleball, and fitness amenities.</div>`;
  const filtered = activeLifestyleAmenities().length !== state.lifestyle.length;
  return `<div class="lifestyle-card">
    <div class="lifestyle-head"><b>Lifestyle & Amenities</b><span>${summary.total.toLocaleString()} visible POIs</span></div>
    ${filtered ? `<div class="retail-filter-note">Filtered from ${state.lifestyle.length.toLocaleString()} total amenities</div>` : ''}
    <div class="lifestyle-grid">
      <div><span>Golf</span><b>${summary.Golf.toLocaleString()}</b></div>
      <div><span>Tennis</span><b>${summary.Tennis.toLocaleString()}</b></div>
      <div><span>Pickleball</span><b>${summary.Pickleball.toLocaleString()}</b></div>
      <div><span>Gyms / Fitness</span><b>${summary.Fitness.toLocaleString()}</b></div>
      <div><span>Sports / Community</span><b>${summary.Center.toLocaleString()}</b></div>
      <div><span>Others</span><b>${summary.Other.toLocaleString()}</b></div>
    </div>
    <div class="lifestyle-nearest"><span>Density</span><b>${summary.density ? summary.density.toFixed(2) : '0.00'} per sq mi</b></div>
  </div>`;
}

function lifestyleOverpassQuery() {
  const [west, south, east, north] = bboxForSubmarkets();
  const bbox = `${south},${west},${north},${east}`;
  return `[out:json][timeout:90];(
    node["leisure"="golf_course"](${bbox});
    way["leisure"="golf_course"](${bbox});
    relation["leisure"="golf_course"](${bbox});

    node["amenity"~"^(fitness_centre|gym|community_centre)$"](${bbox});
    way["amenity"~"^(fitness_centre|gym|community_centre)$"](${bbox});
    relation["amenity"~"^(fitness_centre|gym|community_centre)$"](${bbox});

    node["leisure"="sports_centre"](${bbox});
    way["leisure"="sports_centre"](${bbox});
    relation["leisure"="sports_centre"](${bbox});

    node["sport"~"^(tennis|pickleball)$"](${bbox});
    way["sport"~"^(tennis|pickleball)$"](${bbox});
    relation["sport"~"^(tennis|pickleball)$"](${bbox});

    node["leisure"="pitch"]["sport"~"^(tennis|pickleball)$"](${bbox});
    way["leisure"="pitch"]["sport"~"^(tennis|pickleball)$"](${bbox});
    relation["leisure"="pitch"]["sport"~"^(tennis|pickleball)$"](${bbox});
  );out center tags;`;
}

function lifestyleOverpassElementToFeature(el) {
  const lon = el.lon !== undefined ? el.lon : el.center && el.center.lon;
  const lat = el.lat !== undefined ? el.lat : el.center && el.center.lat;
  if (lon === undefined || lat === undefined) return null;
  const tags = el.tags || {};
  const category = lifestyleCategory(tags);
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [lon, lat] },
    properties: {
      OSMID: `${el.type}/${el.id}`,
      Name: tags.name || tags.brand || lifestyleCategoryLabel(category),
      Brand: tags.brand || '',
      LifestyleCategory: category,
      Subcategory: tags.amenity || tags.leisure || tags.sport || '',
      City: tags['addr:city'] || '',
      State: tags['addr:state'] || '',
      Source: 'OpenStreetMap'
    }
  };
}

function buildLifestyleLayer() {
  const wasVisible = state.lifestyleLayer && state.map && state.map.hasLayer(state.lifestyleLayer);
  if (state.lifestyleLayer && state.map && state.map.hasLayer(state.lifestyleLayer)) state.map.removeLayer(state.lifestyleLayer);
  state.lifestyleMarkerIndex = new Map();
  state.lifestyleLayer = L.markerClusterGroup({
    chunkedLoading: true,
    chunkInterval: 120,
    chunkDelay: 30,
    showCoverageOnHover: false,
    spiderfyOnMaxZoom: true,
    disableClusteringAtZoom: 14,
    maxClusterRadius: 55
  });
  activeLifestyleAmenities().forEach(feature => {
    const coords = feature.geometry && feature.geometry.coordinates;
    if (!coords || coords.length < 2) return;
    const p = feature.properties;
    const marker = L.marker([coords[1], coords[0]], { icon: lifestyleIcon(p.LifestyleCategory) });
    marker.feature = feature;
    marker._atlasDirectionsLabel = p.Name || 'Lifestyle Amenity';
    marker.bindPopup(lifestylePopupHtml(p));
    enableMarkerHoverPopup(marker);
    marker.on('click', () => { if (!state.directions.active) selectLifestyleAmenity(feature); });
    state.lifestyleMarkerIndex.set(p.OSMID, marker);
    state.lifestyleLayer.addLayer(marker);
  });
  if (wasVisible) state.lifestyleLayer.addTo(state.map);
}

async function loadLifestyle(showLayer = false) {
  if (state.lifestyleLoaded) {
    if (showLayer && !state.lifestyleLayer) buildLifestyleLayer();
    if (showLayer && state.lifestyleLayer && !state.map.hasLayer(state.lifestyleLayer)) state.lifestyleLayer.addTo(state.map);
    return;
  }
  if (state.lifestyleLoadPromise) {
    await state.lifestyleLoadPromise;
    if (showLayer && !state.lifestyleLayer) buildLifestyleLayer();
    if (showLayer && state.lifestyleLayer && !state.map.hasLayer(state.lifestyleLayer)) state.lifestyleLayer.addTo(state.map);
    return;
  }
  state.lifestyleLoadPromise = (async () => {
    const badge = document.getElementById('lifestyleCountBadge');
    if (badge) badge.textContent = 'Preloading...';
    let features = readLocalPoiCache('lifestyle');
    if (!features) {
      const data = await fetchOverpass(lifestyleOverpassQuery());
      const seen = new Set();
      features = (data.elements || []).map(lifestyleOverpassElementToFeature).filter(Boolean).filter(f => {
        if (seen.has(f.properties.OSMID)) return false;
        seen.add(f.properties.OSMID);
        assignLifestyleToSubmarket(f);
        return !!f.properties.SubmarketID;
      });
      writeLocalPoiCache('lifestyle', features);
    }
    state.lifestyle = features;
    state.lifestyleLoaded = true;
    if (badge) badge.textContent = `${state.lifestyle.length.toLocaleString()} loaded`;
    updateLifestyleFilterPanel();
    buildSearchIndex();
    { const input = document.getElementById('searchInput'); if (input) renderSearchResults(input.value || ''); }
    if (state.selected) renderSelected(state.selected.properties); else renderHomeSummary();
  })();
  try {
    await state.lifestyleLoadPromise;
  } finally {
    state.lifestyleLoadPromise = null;
  }
  if (showLayer && !state.lifestyleLayer) buildLifestyleLayer();
  if (showLayer && state.lifestyleLayer && !state.map.hasLayer(state.lifestyleLayer)) state.lifestyleLayer.addTo(state.map);
}

function applyLifestyleFilters() {
  if (!state.lifestyleLoaded) return;
  buildLifestyleLayer();
  if (document.getElementById('toggleLifestyle')?.checked && !state.map.hasLayer(state.lifestyleLayer)) state.lifestyleLayer.addTo(state.map);
  const visibleCount = activeLifestyleAmenities().length;
  const badge = document.getElementById('lifestyleCountBadge');
  if (badge) badge.textContent = `${visibleCount.toLocaleString()} shown`;
  updateLifestyleFilterPanel();
  if (state.submarketLayer) state.submarketLayer.setStyle(styleFeature);
  if (state.selected) renderSelected(state.selected.properties); else renderHomeSummary();
}

function updateLifestyleFilterPanel() {
  const panel = document.getElementById('lifestyleFilterPanel');
  if (!panel) return;
  const visibleCount = state.lifestyleLoaded ? activeLifestyleAmenities().length : 0;
  panel.classList.toggle('active', !!document.getElementById('toggleLifestyle')?.checked);
  const count = document.getElementById('lifestyleFilterCount');
  if (count) count.textContent = state.lifestyleLoaded ? `${visibleCount.toLocaleString()} of ${state.lifestyle.length.toLocaleString()} visible` : 'Load Lifestyle & Amenities';
}

function selectLifestyleAmenity(feature) {
  if (state.lifestyleLayer && !state.map.hasLayer(state.lifestyleLayer)) state.lifestyleLayer.addTo(state.map);
  const toggle = document.getElementById('toggleLifestyle');
  if (toggle) toggle.checked = true;
  const target = state.lifestyleMarkerIndex ? state.lifestyleMarkerIndex.get(feature.properties.OSMID) : null;
  if (target) {
    state.map.setView(target.getLatLng(), Math.max(state.map.getZoom(), 14));
    if (state.lifestyleLayer.zoomToShowLayer) {
      state.lifestyleLayer.zoomToShowLayer(target, () => target.openPopup());
    } else {
      target.openPopup();
    }
  }
}


function defaultBuilderTierState() {
  return BUILDER_TIER_ORDER.reduce((acc, key) => {
    const cfg = state.builderTierConfig[key];
    acc[key] = { min: cfg.min, max: cfg.max };
    return acc;
  }, {});
}

function hydrateBuilderTierState() {
  state.builderFilters.TierNames = state.builderFilters.TierNames || {};
  const defaults = defaultBuilderTierState();
  const applyDefaults = () => {
    BUILDER_TIER_ORDER.forEach(key => {
      state.builderFilters.TierNames[key] = true;
      state.builderTierConfig[key] = { ...state.builderTierConfig[key], ...(defaults[key] || {}) };
    });
  };
  if (typeof window === 'undefined' || !window.localStorage) {
    applyDefaults();
    return;
  }
  try {
    const raw = localStorage.getItem(BUILDER_TIER_STORAGE_KEY);
    if (!raw) {
      applyDefaults();
      return;
    }
    const parsed = JSON.parse(raw);
    const savedSelected = (parsed && parsed.selected) || {};
    const savedConfig = (parsed && parsed.config) || {};
    BUILDER_TIER_ORDER.forEach(key => {
      state.builderFilters.TierNames[key] = savedSelected[key] !== undefined ? !!savedSelected[key] : true;
      const cfg = state.builderTierConfig[key] || {};
      const saved = savedConfig[key] || {};
      const min = saved.min === '' || saved.min === null || saved.min === undefined ? cfg.min : Number(saved.min);
      const max = saved.max === '' || saved.max === null || saved.max === undefined ? cfg.max : Number(saved.max);
      state.builderTierConfig[key] = { ...cfg, min: Number.isFinite(min) ? min : cfg.min, max: saved.max === '' ? null : (max === null || max === undefined || Number.isNaN(max) ? cfg.max : max) };
    });
  } catch (err) {
    console.warn('Unable to load builder tier preferences', err);
    applyDefaults();
  }
}

function persistBuilderTierState() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.setItem(BUILDER_TIER_STORAGE_KEY, JSON.stringify({
      selected: state.builderFilters.TierNames || {},
      config: BUILDER_TIER_ORDER.reduce((acc, key) => {
        const cfg = state.builderTierConfig[key] || {};
        acc[key] = { min: cfg.min ?? '', max: cfg.max ?? '' };
        return acc;
      }, {})
    }));
  } catch (err) {
    console.warn('Unable to save builder tier preferences', err);
  }
}

function parseCurrencyNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(String(value).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

function builderPriceMax(feature) {
  const p = feature.properties || {};
  return parseCurrencyNumber(p.PriceMax);
}

function builderTierForFeature(feature) {
  const priceMax = builderPriceMax(feature);
  if (priceMax === null) return null;
  for (const key of BUILDER_TIER_ORDER) {
    const cfg = state.builderTierConfig[key] || {};
    const min = parseCurrencyNumber(cfg.min);
    const max = parseCurrencyNumber(cfg.max);
    const minOk = min === null || priceMax >= min;
    const maxOk = max === null || priceMax <= max;
    if (minOk && maxOk) return key;
  }
  return null;
}

function passesBuilderTierFilter(feature) {
  const selected = (state.builderFilters || {}).TierNames || {};
  const values = BUILDER_TIER_ORDER.map(key => selected[key] !== false);
  const anySelected = values.some(Boolean);
  if (!anySelected) return true;
  const allSelected = values.every(Boolean);
  const tierKey = builderTierForFeature(feature);
  if (!tierKey) return allSelected;
  return !!selected[tierKey];
}

function builderMatchesScopeFilters(feature, ignoreBuilderNames = false) {
  if (!builderProductStatusMatch(feature)) return false;
  if (!passesBuilderTierFilter(feature)) return false;
  if (ignoreBuilderNames) return true;
  const selectedBuilderKeys = Object.entries((state.builderFilters || {}).BuilderNames || {}).filter(([, checked]) => checked).map(([key]) => key);
  if (!selectedBuilderKeys.length) return true;
  const selected = new Set(selectedBuilderKeys);
  return builderNamesForFeature(feature).some(builder => selected.has(canonicalBuilderKey(builder)));
}

function builderCommunitySelectionKey(feature) {
  const p = feature && feature.properties ? feature.properties : {};
  const id = p.BuilderSubdivisionID ?? p.BuilderSubdivisionId ?? p.builderSubdivisionID ?? p.ID;
  if (id !== null && id !== undefined && String(id).trim()) return `id:${String(id).trim()}`;
  const coords = feature && feature.geometry && feature.geometry.coordinates;
  const lng = Number(coords && coords[0]);
  const lat = Number(coords && coords[1]);
  const name = String(p.Subdivision || p.CommunityName || '').trim().toLowerCase();
  const coordinateKey = Number.isFinite(lat) && Number.isFinite(lng) ? `${lat.toFixed(6)},${lng.toFixed(6)}` : '';
  return `community:${name}|${coordinateKey}`;
}

function builderCommunityIsSelected(feature) {
  return state.builderSelectedCommunities.has(builderCommunitySelectionKey(feature));
}

function setBuilderCommunitySelected(feature, selected) {
  const key = builderCommunitySelectionKey(feature);
  if (selected) state.builderSelectedCommunities.add(key);
  else state.builderSelectedCommunities.delete(key);
  return selected;
}

function activeBuilderSubdivisions() {
  if (state.builderFilters && state.builderFilters.SelectedCommunities) {
    return state.builders.filter(feature => builderCommunityIsSelected(feature));
  }
  return state.builders.filter(feature => builderMatchesScopeFilters(feature));
}

function normalizeSingleBuilderName(builder) {
  const raw = String(builder || '').trim();
  if (!raw || raw === '—' || /^unknown$/i.test(raw)) return '?';
  if (raw.toLowerCase().startsWith('lennar')) return 'Lennar Homes';
  return raw
    .replace(/\bInc\.?$/i, '')
    .replace(/\bLLC$/i, '')
    .replace(/\bHomes?$/i, 'Homes')
    .trim() || '?';
}

function builderNamesForFeature(feature) {
  const p = feature.properties || {};
  const raw = String(p.Builder || '').trim();
  const parts = raw ? raw.split('|').map(b => normalizeSingleBuilderName(b)).filter(Boolean) : [];
  const seen = new Set();
  const names = [];
  parts.forEach(name => {
    const key = canonicalBuilderKey(name);
    if (!seen.has(key)) { seen.add(key); names.push(name); }
  });
  return names.length ? names : ['?'];
}

function primaryBuilderForFeature(featureOrBuilder) {
  if (featureOrBuilder && featureOrBuilder.properties) {
    const names = builderNamesForFeature(featureOrBuilder);
    const lennar = names.find(name => canonicalBuilderKey(name) === 'lennar homes');
    return lennar || names[0] || '?';
  }
  const raw = String(featureOrBuilder || '').trim();
  const names = raw ? raw.split('|').map(b => normalizeSingleBuilderName(b)).filter(Boolean) : [];
  const lennar = names.find(name => canonicalBuilderKey(name) === 'lennar homes');
  return lennar || names[0] || '?';
}

function canonicalBuilderKey(builder) {
  const b = normalizeSingleBuilderName(builder);
  if (!b || b === '?' || b === '—' || /^unknown$/i.test(b)) return '?';
  if (b.toLowerCase().startsWith('lennar')) return 'lennar homes';
  return b.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function displayBuilderName(builder) {
  const b = normalizeSingleBuilderName(builder);
  if (!b || b === '?' || b === '—' || /^unknown$/i.test(b)) return '?';
  if (b.toLowerCase().startsWith('lennar')) return 'Lennar Homes';
  return b;
}

function displayBuilderList(builder) {
  const raw = String(builder || '').trim();
  const names = raw ? raw.split('|').map(b => displayBuilderName(b)).filter(Boolean) : ['?'];
  const seen = new Set();
  const out = [];
  names.forEach(name => {
    const key = canonicalBuilderKey(name);
    if (!seen.has(key)) { seen.add(key); out.push(name); }
  });
  return out.join(' | ') || '?';
}

function builderProductStatusMatch(feature) {
  const p = feature.properties || {};
  const f = state.builderFilters || {};
  const product = p.ProductStyle || '';
  const status = p.Status || '';
  const productMatch =
    (product === 'Single-Family Detached' && f.SingleFamily) ||
    (product === 'Townhomes' && f.Townhomes) ||
    (!['Single-Family Detached','Townhomes'].includes(product));
  const statusMatch =
    (status === 'Active' && f.Active) ||
    (status === 'Future' && f.Future) ||
    (status === 'Built Out' && f.BuiltOut) ||
    (!['Active','Future','Built Out'].includes(status));
  return productMatch && statusMatch;
}

function builderSummaryForSubmarket(submarketID, areaSqMi) {
  const rows = activeBuilderSubdivisions().filter(b => b.properties.SubmarketID === submarketID);
  return builderSummary(rows, areaSqMi);
}

function builderSummaryForFeatures(features) {
  const ids = new Set(features.map(f => f.properties.SubmarketID));
  const area = features.reduce((sum, f) => sum + Number(f.properties.AreaSqMi || 0), 0);
  return builderSummary(activeBuilderSubdivisions().filter(b => ids.has(b.properties.SubmarketID)), area);
}

function builderSummary(rows, areaSqMi = 0) {
  const out = { total: rows.length, active: 0, future: 0, built_out: 0, single_family: 0, townhomes: 0, builders_count: 0, builders: [], starts_by_builder: [], units_planned: 0, units_remaining: 0, annual_starts: 0, annual_closings: 0, vacant_developed_lots: 0, under_construction: 0, density: 0, communities: [] };
  const builders = new Set();
  const startsByBuilder = new Map();
  rows.forEach(f => {
    const p = f.properties || {};
    if (p.Status === 'Active') out.active += 1;
    else if (p.Status === 'Future') out.future += 1;
    else if (p.Status === 'Built Out') out.built_out += 1;
    if (p.ProductStyle === 'Townhomes') out.townhomes += 1;
    else if (p.ProductStyle === 'Single-Family Detached') out.single_family += 1;
    const builderNames = builderNamesForFeature(f);
    builderNames.forEach(b => builders.add(displayBuilderName(b)));
    const annualStarts = Number(p.AnnualStarts || 0);
    const allocatedStarts = builderNames.length ? annualStarts / builderNames.length : annualStarts;
    if (builderNames.length) {
      builderNames.forEach(b => { const name = displayBuilderName(b); startsByBuilder.set(name, (startsByBuilder.get(name) || 0) + allocatedStarts); });
    }
    out.units_planned += Number(p.UnitsPlanned || 0);
    out.units_remaining += Number(p.UnitsRemaining || 0);
    out.annual_starts += annualStarts;
    out.annual_closings += Number(p.AnnualClosings || 0);
    out.vacant_developed_lots += Number(p.VacantDevelopedLots || 0);
    out.under_construction += Number(p.UnderConstruction || 0);
    out.communities.push({ name: p.Subdivision || p.CommunityName || '', builder: displayBuilderList(p.Builder), status: p.Status || '', product: p.ProductStyle || '', units_remaining: p.UnitsRemaining, annual_starts: p.AnnualStarts });
  });
  out.builders = Array.from(builders).sort();
  out.builders_count = out.builders.length;
  out.starts_by_builder = Array.from(startsByBuilder.entries())
    .map(([builder, starts]) => ({ builder, starts, pct: out.annual_starts ? (starts / out.annual_starts) * 100 : 0 }))
    .sort((a, b) => b.starts - a.starts || a.builder.localeCompare(b.builder));
  out.density = areaSqMi ? out.total / Number(areaSqMi) : 0;
  return out;
}

function colorForBuilderDensity(density) {
  if (density === null || density === undefined || Number.isNaN(Number(density)) || density <= 0) return '#e5e7eb';
  if (density >= 1.2) return '#581c87';
  if (density >= 0.6) return '#7e22ce';
  if (density >= 0.25) return '#a855f7';
  return '#e9d5ff';
}


function detailKey(label) {
  return String(label || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function detailOpenAttr(label) {
  return state.detailOpen[detailKey(label)] ? ' open' : '';
}

function bindPersistentDetails() {
  const panel = document.getElementById('selectedPanel');
  if (!panel) return;
  panel.addEventListener('toggle', event => {
    const details = event.target;
    if (!details || String(details.tagName).toLowerCase() !== 'details') return;
    const summary = details.querySelector('summary');
    if (!summary) return;
    state.detailOpen[detailKey(summary.textContent)] = details.open;
  }, true);
}

function normalizeBuilderName(builder) {
  return primaryBuilderForFeature(builder);
}

function builderDisplayLetter(builder) {
  const b = normalizeBuilderName(builder);
  if (!b || b === '—' || /^unknown$/i.test(b)) return '?';
  if (/^d\.?\s*r\.?\s*horton/i.test(b)) return 'D';
  if (b.toLowerCase().startsWith('lennar')) return 'L';
  if (/^adams/i.test(b)) return 'A';
  if (/^dsld/i.test(b)) return 'D';
  if (/^holiday/i.test(b)) return 'H';
  if (/^meritage/i.test(b)) return 'M';
  if (/^maronda/i.test(b)) return 'M';
  if (/^century/i.test(b)) return 'C';
  if (/^valor/i.test(b)) return 'V';
  const m = b.match(/[A-Za-z]/);
  return m ? m[0].toUpperCase() : '?';
}

function builderColorClass(builder) {
  const normalized = normalizeBuilderName(builder);
  const b = normalized.toLowerCase();
  if (!b || b === '?' || b === '—' || /^unknown$/i.test(b)) return 'builder-other';
  if (b.startsWith('lennar')) return 'builder-lennar';
  if (/^d\.?\s*r\.?\s*horton/.test(b)) return 'builder-drhorton';
  if (/^adams/.test(b)) return 'builder-adams';
  if (/^dsld/.test(b)) return 'builder-dsld';
  if (/^holiday/.test(b)) return 'builder-holiday';
  if (/^meritage/.test(b)) return 'builder-meritage';
  if (/^maronda/.test(b)) return 'builder-maronda';
  if (/^century/.test(b)) return 'builder-century';
  if (/^valor/.test(b)) return 'builder-valor';
  const idx = hashStringToInt(canonicalBuilderKey(normalized)) % BUILDER_COLOR_CLASSES.length;
  return BUILDER_COLOR_CLASSES[idx];
}

function builderIcon(builder, status) {
  const s = String(status || '').toLowerCase();
  const statusCls = s.includes('future') ? 'builder-future' : s.includes('built') ? 'builder-built' : 'builder-active';
  const colorCls = builderColorClass(builder);
  const label = builderDisplayLetter(builder);
  return L.divIcon({ className: '', html: `<div class="builder-marker ${statusCls} ${colorCls}">${label}</div>`, iconSize: [24,24], iconAnchor: [12,12], popupAnchor: [0,-12] });
}

function builderRangeText(minVal, maxVal, kind = 'number') {
  const fmtValue = (v) => {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    if (!Number.isFinite(n)) return null;
    const rounded = Math.round(n);
    if (kind === 'money') return '$' + rounded.toLocaleString();
    return rounded.toLocaleString();
  };
  const minText = fmtValue(minVal);
  const maxText = fmtValue(maxVal);
  if (minText && maxText) return `${minText} - ${maxText}`;
  return minText || maxText || 'N/A';
}

function builderHomesiteSizeText(widthMinVal, widthMaxVal, areaMinVal, areaMaxVal) {
  const validPositive = (v) => {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const widthMin = validPositive(widthMinVal);
  const widthMax = validPositive(widthMaxVal);
  const areaMin = validPositive(areaMinVal);
  const areaMax = validPositive(areaMaxVal);

  const dimensionPair = (width, area) => {
    if (!width || !area) return null;
    const depth = area / width;
    if (!Number.isFinite(depth) || depth <= 0) return null;
    return `${Math.round(width)}' x ${Math.round(depth)}'`;
  };

  const minPair = dimensionPair(widthMin || widthMax, areaMin || areaMax);
  const maxPair = dimensionPair(widthMax || widthMin, areaMax || areaMin);
  if (minPair && maxPair) return minPair === maxPair ? minPair : `${minPair} - ${maxPair}`;
  return minPair || maxPair || '-';
}


function directionLabelForMarker(marker) {
  if (!marker) return 'Selected location';
  if (marker._atlasDirectionsLabel) return String(marker._atlasDirectionsLabel);
  const p = marker.feature && marker.feature.properties ? marker.feature.properties : null;
  if (p) return String(p.Subdivision || p.NAME || p.Name || p.Brand || p.DisplayName || 'Selected location');
  return 'Selected location';
}

function ensureDirectionsButton(marker) {
  if (!marker || !marker.getPopup || !marker.getPopup()) return;
  const popup = marker.getPopup();
  const el = popup.getElement && popup.getElement();
  if (!el) return;
  const content = el.querySelector('.leaflet-popup-content');
  if (!content || content.querySelector('.atlas-directions-btn')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'atlas-directions-btn';
  btn.textContent = 'Directions to';
  btn.title = 'Start directions from this location';
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (typeof L !== 'undefined' && L.DomEvent) L.DomEvent.stop(event);
    const ll = marker.getLatLng();
    startDirectionsFrom(ll, directionLabelForMarker(marker));
    state.map?.closePopup();
  });
  const wrap = document.createElement('div');
  wrap.className = 'atlas-directions-actions';
  wrap.appendChild(btn);
  content.appendChild(wrap);
}

function enableDirectionsDestinationOnMarker(marker) {
  if (!marker || marker._atlasDirectionsDestinationEnabled) return marker;
  marker._atlasDirectionsDestinationEnabled = true;
  return marker;
}

function enableMarkerHoverPopup(marker) {
  if (!marker || marker._atlasHoverPopupEnabled) return marker;
  marker._atlasHoverPopupEnabled = true;
  marker._atlasPopupPinned = false;

  marker.on('mouseover', () => {
    if (!state.directions.active && !marker._atlasPopupPinned && marker.getPopup && marker.getPopup()) marker.openPopup();
  });
  marker.on('mouseout', () => {
    if (!marker._atlasPopupPinned && marker.getPopup && marker.getPopup()) marker.closePopup();
  });
  marker.on('popupopen', () => {
    ensureDirectionsButton(marker);
    requestAnimationFrame(() => requestAnimationFrame(() => ensureDirectionsButton(marker)));
  });
  marker.on('click', (event) => {
    if (state.directions && state.directions.active) {
      L.DomEvent.stopPropagation(event);
      marker.closePopup();
      handleDirectionsPoint(marker.getLatLng(), directionLabelForMarker(marker));
      return;
    }
    if (marker.getPopup && marker.getPopup()) {
      marker._atlasPopupPinned = true;
      marker.openPopup();
      requestAnimationFrame(() => requestAnimationFrame(() => ensureDirectionsButton(marker)));
    }
  });
  marker.on('popupclose', () => {
    marker._atlasPopupPinned = false;
  });
  enableDirectionsDestinationOnMarker(marker);
  return marker;
}

function ensureDirectionsPanel() {
  if (!state.map) return null;
  let panel = document.getElementById('atlasDirectionsPanel');
  if (panel) return panel;
  panel = document.createElement('div');
  panel.id = 'atlasDirectionsPanel';
  panel.className = 'atlas-directions-panel';
  panel.innerHTML = `
    <div class="atlas-directions-head"><div><b>Directions</b><span class="atlas-directions-status"></span></div><button type="button" class="atlas-directions-close" title="End directions">×</button></div>
    <div class="atlas-directions-route-labels"><div><span>From</span><b class="atlas-directions-from">—</b></div><div><span>To</span><b class="atlas-directions-to">Click a destination</b></div></div>
    <div class="atlas-directions-summary" hidden><div><span>Distance</span><b class="atlas-directions-distance">—</b></div><div><span>Drive time</span><b class="atlas-directions-time">—</b></div></div>
    <div class="atlas-directions-loading" hidden>Calculating route…</div>
    <ol class="atlas-directions-steps" hidden></ol>
    <button type="button" class="atlas-directions-end">End Directions</button>`;
  const mapEl = state.map.getContainer();
  mapEl.appendChild(panel);
  L.DomEvent.disableClickPropagation(panel);
  L.DomEvent.disableScrollPropagation(panel);
  panel.querySelector('.atlas-directions-close')?.addEventListener('click', () => endDirections());
  panel.querySelector('.atlas-directions-end')?.addEventListener('click', () => endDirections());
  return panel;
}

function formatDirectionsDistance(meters) {
  const miles = Number(meters || 0) / 1609.344;
  if (miles < 0.1) return `${Math.round(Number(meters || 0) * 3.28084)} ft`;
  return `${miles.toFixed(miles < 10 ? 1 : 0)} mi`;
}

function formatDirectionsDuration(seconds) {
  const minutes = Math.max(1, Math.round(Number(seconds || 0) / 60));
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

function directionsStepText(step) {
  const m = step && step.maneuver ? step.maneuver : {};
  const type = String(m.type || '').toLowerCase();
  const modifier = String(m.modifier || '').toLowerCase().replace(/_/g, ' ');
  const road = step && step.name ? String(step.name) : '';
  if (type === 'depart') return road ? `Depart on ${road}` : 'Depart';
  if (type === 'arrive') return 'Arrive at your destination';
  if (type === 'roundabout' || type === 'rotary') return road ? `Enter the roundabout toward ${road}` : 'Enter the roundabout';
  if (type === 'merge') return road ? `Merge onto ${road}` : 'Merge';
  if (type === 'fork') return road ? `Keep ${modifier || 'ahead'} onto ${road}` : `Keep ${modifier || 'ahead'}`;
  if (type === 'on ramp') return road ? `Take the ramp to ${road}` : 'Take the ramp';
  if (type === 'off ramp') return road ? `Take the exit to ${road}` : 'Take the exit';
  if (type === 'continue') return road ? `Continue on ${road}` : 'Continue straight';
  if (type === 'new name') return road ? `Continue onto ${road}` : 'Continue';
  if (type === 'turn') return road ? `Turn ${modifier || ''} onto ${road}`.replace('  ', ' ').trim() : `Turn ${modifier || ''}`.trim();
  return road ? `Continue on ${road}` : 'Continue';
}

function updateDirectionsPanel(stateText = '') {
  const panel = ensureDirectionsPanel();
  if (!panel) return;
  panel.querySelector('.atlas-directions-status').textContent = stateText ? ` • ${stateText}` : '';
  panel.querySelector('.atlas-directions-from').textContent = state.directions.originLabel || 'Click a starting point';
  panel.querySelector('.atlas-directions-to').textContent = state.directions.origin ? state.directions.destinationLabel || 'Click a destination' : '—';
}

function clearDirectionsRouteLayers() {
  if (state.directions.routeLayer && state.map && state.map.hasLayer(state.directions.routeLayer)) state.map.removeLayer(state.directions.routeLayer);
  if (state.directions.destinationMarker && state.map && state.map.hasLayer(state.directions.destinationMarker)) state.map.removeLayer(state.directions.destinationMarker);
  state.directions.routeLayer = null;
  state.directions.destinationMarker = null;
}

function setDirectionsCursor(active) {
  const mapEl = state.map?.getContainer();
  if (mapEl) mapEl.classList.toggle('atlas-directions-active', !!active);
  document.getElementById('directionsToggle')?.setAttribute('aria-pressed', String(!!active));
}

function beginDirections(latlng = null, label = '') {
  if (!state.map) return;
  if (state.directions.active) endDirections();
  if (state.streetView.active || state.streetView.loading) setStreetViewMode(false);
  if (marketSnapshotModeActive()) resetMarketSnapshotMode();
  if (marketQuickviewModeActive()) resetMarketQuickviewMode();
  if (state.newDealsAddMode || state.newDealsAddCategoryChooserOpen) setNewDealAddMode(false);
  state.map.closePopup();
  state.directions.active = true;
  state.directions.origin = latlng ? { lat: Number(latlng.lat), lng: Number(latlng.lng) } : null;
  state.directions.originLabel = label;
  const panel = ensureDirectionsPanel();
  panel.hidden = false;
  panel.classList.add('active');
  panel.querySelector('.atlas-directions-summary').hidden = true;
  panel.querySelector('.atlas-directions-loading').hidden = true;
  panel.querySelector('.atlas-directions-steps').hidden = true;
  updateDirectionsPanel(latlng ? 'Choose destination' : 'Choose starting point');
  setDirectionsCursor(true);
}

function startDirectionsFrom(latlng, label = 'Selected location') {
  if (latlng) beginDirections(latlng, label);
}

function handleDirectionsPoint(latlng, label = '') {
  if (!state.directions.active || !latlng) return;
  const point = { lat: Number(latlng.lat), lng: Number(latlng.lng) };
  if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng)) return;
  const pointLabel = label || `${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`;
  if (state.directions.origin) {
    handleDirectionsDestination(point, pointLabel);
    return;
  }
  state.directions.origin = point;
  state.directions.originLabel = pointLabel;
  state.directions.originMarker = L.circleMarker(point, {
    radius: 8, color: '#17385f', weight: 3, fillColor: '#17385f', fillOpacity: 1, interactive: false
  }).addTo(state.map);
  updateDirectionsPanel('Choose destination');
}

async function fetchDrivingRoute(origin, destination, requestId) {
  const coords = `${Number(origin.lng)},${Number(origin.lat)};${Number(destination.lng)},${Number(destination.lat)}`;
  const url = `${DIRECTIONS_ROUTER_URL}/${coords}?overview=full&geometries=geojson&steps=true&alternatives=false`;
  const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
  if (requestId !== state.directions.requestId) return null;
  if (!response.ok) throw new Error(`Routing service returned ${response.status}`);
  const data = await response.json();
  if (!data || data.code !== 'Ok' || !data.routes || !data.routes.length) throw new Error('No driving route was found between those locations.');
  return data.routes[0];
}

async function handleDirectionsDestination(latlng, label = 'Selected location') {
  if (!state.directions.active || !state.directions.origin || !latlng) return;
  const destination = { lat: Number(latlng.lat), lng: Number(latlng.lng) };
  if (!Number.isFinite(destination.lat) || !Number.isFinite(destination.lng)) return;
  state.directions.destination = destination;
  state.directions.destinationLabel = label || 'Selected location';
  state.directions.requestId += 1;
  const requestId = state.directions.requestId;
  clearDirectionsRouteLayers();
  const panel = ensureDirectionsPanel();
  panel.hidden = false;
  panel.classList.add('active');
  panel.querySelector('.atlas-directions-summary').hidden = true;
  panel.querySelector('.atlas-directions-steps').hidden = true;
  panel.querySelector('.atlas-directions-loading').hidden = false;
  updateDirectionsPanel('Calculating route');
  if (state.map) {
    state.directions.destinationMarker = L.circleMarker([destination.lat, destination.lng], { radius: 8, color: '#17385f', weight: 3, fillColor: '#fff', fillOpacity: 1, interactive: false });
    state.directions.destinationMarker.addTo(state.map);
  }
  try {
    const route = await fetchDrivingRoute(state.directions.origin, destination, requestId);
    if (!route || requestId !== state.directions.requestId || !state.directions.active) return;
    state.directions.routeLayer = L.geoJSON(route.geometry, { interactive: false, style: { color: '#17385f', weight: 5, opacity: 0.9 } }).addTo(state.map);
    const summary = panel.querySelector('.atlas-directions-summary');
    summary.hidden = false;
    panel.querySelector('.atlas-directions-distance').textContent = formatDirectionsDistance(route.distance);
    panel.querySelector('.atlas-directions-time').textContent = formatDirectionsDuration(route.duration);
    const steps = panel.querySelector('.atlas-directions-steps');
    const allSteps = (route.legs || []).flatMap(leg => leg.steps || []).filter(Boolean);
    steps.innerHTML = allSteps.slice(0, 30).map(step => `<li><div>${escapeHtml(directionsStepText(step))}</div><span>${formatDirectionsDistance(step.distance || 0)}</span></li>`).join('');
    steps.hidden = !allSteps.length;
    panel.querySelector('.atlas-directions-loading').hidden = true;
    updateDirectionsPanel('Route ready');
    if (state.map && state.directions.routeLayer) {
      const bounds = state.directions.routeLayer.getBounds();
      if (bounds && bounds.isValid()) state.map.fitBounds(bounds, { padding: [56, 56], maxZoom: 15 });
    }
  } catch (err) {
    if (requestId !== state.directions.requestId || !state.directions.active) return;
    panel.querySelector('.atlas-directions-loading').hidden = true;
    panel.querySelector('.atlas-directions-summary').hidden = true;
    const steps = panel.querySelector('.atlas-directions-steps');
    steps.hidden = false;
    steps.innerHTML = `<li class="atlas-directions-error">${escapeHtml(err.message || 'Could not calculate driving directions.')}</li>`;
    updateDirectionsPanel('Route unavailable');
  }
}

function handleDirectionsMapClick(latlng) {
  if (!state.directions.active) return false;
  handleDirectionsPoint(latlng);
  return true;
}

function endDirections() {
  state.directions.requestId += 1;
  clearDirectionsRouteLayers();
  state.directions.originMarker?.remove();
  state.directions.originMarker = null;
  state.directions.active = false;
  state.directions.origin = null;
  state.directions.destination = null;
  state.directions.originLabel = '';
  state.directions.destinationLabel = '';
  setDirectionsCursor(false);
  const panel = document.getElementById('atlasDirectionsPanel');
  if (panel) { panel.classList.remove('active'); panel.hidden = true; }
}

function positionBuilderHoverPopup(marker) {
  if (!marker || !state.map || !marker.getPopup || !marker.getPopup()) return;
  const popup = marker.getPopup();
  const el = popup.getElement && popup.getElement();
  const mapEl = state.map.getContainer && state.map.getContainer();
  if (!el || !mapEl) return;

  // Let Leaflet establish its normal popup position first, then offset the
  // popup inside the existing map viewport. This avoids auto-panning the map.
  el.style.marginLeft = '0px';
  el.style.marginTop = '0px';
  el.classList.remove('builder-popup-side');

  const mapRect = mapEl.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  const point = state.map.latLngToContainerPoint(marker.getLatLng());
  const pad = 8;
  const gap = 12;
  const mapW = state.map.getSize().x;
  const mapH = state.map.getSize().y;
  const popupW = rect.width;
  const popupH = rect.height;
  const markerX = point.x;
  const markerY = point.y;

  let placement = 'top';
  let left = markerX - (popupW / 2);
  let top = markerY - popupH - gap;

  const fitsTop = top >= pad;
  const fitsRight = markerX + gap + popupW <= mapW - pad;
  const fitsLeft = markerX - gap - popupW >= pad;
  const fitsBottom = markerY + gap + popupH <= mapH - pad;

  if (fitsTop) {
    placement = 'top';
  } else if (fitsRight) {
    placement = 'right';
    left = markerX + gap;
    top = markerY - (popupH / 2);
  } else if (fitsLeft) {
    placement = 'left';
    left = markerX - popupW - gap;
    top = markerY - (popupH / 2);
  } else if (fitsBottom) {
    placement = 'bottom';
    left = markerX - (popupW / 2);
    top = markerY + gap;
  } else {
    // Nothing fits perfectly; clamp the preferred top position into view.
    placement = 'top';
  }

  left = Math.max(pad, Math.min(left, mapW - popupW - pad));
  top = Math.max(pad, Math.min(top, mapH - popupH - pad));

  const currentLeft = rect.left - mapRect.left;
  const currentTop = rect.top - mapRect.top;
  el.style.marginLeft = `${left - currentLeft}px`;
  el.style.marginTop = `${top - currentTop}px`;
  if (placement !== 'top') el.classList.add('builder-popup-side');
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeGreatSchoolsRating(value) {
  const rating = Number(value);
  return Number.isFinite(rating) && rating > 0 ? Math.max(0, Math.min(10, Math.round(rating))) : null;
}

function builderSchoolLevelLabel(level) {
  return String(level || '').replace(/\s*School\s*$/i, '').trim() || 'School';
}

function builderSchoolEntries(v) {
  return String(v || '')
    .split(/[;\n]+/)
    .map(s => s.trim())
    .filter(Boolean);
}

function builderSchoolRating(name, feature) {
  const p = feature && feature.properties ? feature.properties : {};
  const record = ratingForSchoolName({
    NAME: name,
    CITY: p.City || p.CITY || '',
    NMCNTY: p.County || p.NMCNTY || '',
    NCESSCH: p.NCESID || p.NCESSCH || ''
  });
  const rating = record && Number.isFinite(Number(record.Rating)) ? Number(record.Rating) : null;
  return rating !== null && rating > 0 ? rating : null;
}

function builderSchoolText(v, feature) {
  const names = builderSchoolEntries(v);
  if (!names.length) return 'N/A';
  const seen = new Set();
  const rendered = [];
  for (const rawName of names) {
    const name = String(rawName || '').trim();
    if (!name) continue;
    const key = simpleNameKey(name);
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);
    const rating = builderSchoolRating(name, feature);
    rendered.push(`${escapeHtml(name)}${rating !== null ? ` (${rating})` : ' (Not Rated)'}`);
  }
  return rendered.length ? rendered.join('<br>') : 'N/A';
}


function builderSubdivisionPopupContent(feature) {
  const wrap = document.createElement('div');
  wrap.className = 'builder-popup builder-subdivision-popup';
  if (typeof L !== 'undefined' && L.DomEvent) {
    L.DomEvent.disableClickPropagation(wrap);
    L.DomEvent.disableScrollPropagation(wrap);
  }
  const p = feature && feature.properties ? feature.properties : {};
  const coords = feature && feature.geometry && feature.geometry.coordinates;
  const lat = Number(coords && coords[1]);
  const lng = Number(coords && coords[0]);
  const previewReady = Number.isFinite(lat) && Number.isFinite(lng);
  const displayBuilder = displayBuilderList(p.Builder);
  const tier = builderTierForFeature(feature);
  const tierLabel = tier ? ((state.builderTierConfig[tier] || {}).label || tier) : '—';
  const isSelectedCommunity = builderCommunityIsSelected(feature);

  wrap.innerHTML = `
    <h3>${escapeHtml(p.Subdivision || 'Builder Community')}</h3>
    <p><b>Builder:</b> ${escapeHtml(displayBuilder || '—')}</p>
    <p><b>Status:</b> ${escapeHtml(p.Status || '—')}</p>
    <p><b>Product:</b> ${escapeHtml(p.ProductStyle || '—')}</p>
    <p><b>Price:</b> ${builderRangeText(p.PriceMin, p.PriceMax, 'money')}</p>
    <p><b>Square Foot:</b> ${builderRangeText(p.UnitSizeMin, p.UnitSizeMax)}</p>
    <p><b>Homesite Size:</b> ${builderHomesiteSizeText(p.LotWidthMin, p.LotWidthMax, p.LotSizeMin, p.LotSizeMax)}</p>
    <p><b>${builderSchoolLevelLabel('Elementary')}:</b> ${builderSchoolText(p.SchoolElementary, feature)}</p>
    <p><b>${builderSchoolLevelLabel('Middle')}:</b> ${builderSchoolText(p.SchoolMiddle, feature)}</p>
    <p><b>${builderSchoolLevelLabel('High')}:</b> ${builderSchoolText(p.SchoolHigh, feature)}</p>
    <p><b>Combined School Rating:</b> ${builderCombinedSchoolRating(feature)}</p>
    <p><b>Units Remaining:</b> ${fmt(p.UnitsRemaining)}</p>
    <p><b>Annual Starts:</b> ${fmt(p.AnnualStarts)}</p>
    <p><b>City:</b> ${escapeHtml((p.City || '') + (p.State ? ', ' + p.State : ''))}</p>
    <p><b>Coordinates:</b> ${previewReady ? `${lat.toFixed(5)}, ${lng.toFixed(5)}` : 'N/A'}</p>
    <p><b>Submarket:</b> ${escapeHtml(p.SubmarketName || 'Outside submarket boundary')}</p>
    <p><b>Tier:</b> ${escapeHtml(tierLabel)}</p>
    <p><b>Source:</b> ${escapeHtml(p.Source || 'Zonda export')}</p>
    ${previewReady ? `
      <div class="builder-preview-actions">
        <button type="button" class="builder-preview-btn" data-radius="3">3 mile</button>
        <button type="button" class="builder-preview-btn" data-radius="5">5 mile</button>
      </div>
      <div class="builder-community-actions">
        <button type="button" class="atlas-directions-btn" data-builder-directions>Directions to</button>
        <button type="button" class="builder-community-select-btn${isSelectedCommunity ? ' selected' : ''}" data-builder-select aria-pressed="${isSelectedCommunity ? 'true' : 'false'}">${isSelectedCommunity ? 'Selected' : 'Select'}</button>
      </div>` : `<div class="builder-community-actions">
        <button type="button" class="atlas-directions-btn" data-builder-directions>Directions to</button>
        <button type="button" class="builder-community-select-btn${isSelectedCommunity ? ' selected' : ''}" data-builder-select aria-pressed="${isSelectedCommunity ? 'true' : 'false'}">${isSelectedCommunity ? 'Selected' : 'Select'}</button>
      </div>`}`;

  const builderDirectionsBtn = wrap.querySelector('[data-builder-directions]');
  if (builderDirectionsBtn && previewReady) {
    builderDirectionsBtn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (typeof L !== 'undefined' && L.DomEvent) L.DomEvent.stop(event);
      startDirectionsFrom({ lat, lng }, p.Subdivision || 'Builder Subdivision');
      state.map?.closePopup();
    });
  }
  wrap.querySelectorAll('.builder-preview-btn').forEach(btn => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!previewReady) return;
      openNewDealMarketPreview({ lat, lng }, Number(btn.dataset.radius));
    });
  });
  const builderSelectBtn = wrap.querySelector('[data-builder-select]');
  if (builderSelectBtn) {
    builderSelectBtn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (typeof L !== 'undefined' && L.DomEvent) L.DomEvent.stop(event);
      const selected = !builderCommunityIsSelected(feature);
      setBuilderCommunitySelected(feature, selected);
      builderSelectBtn.textContent = selected ? 'Selected' : 'Select';
      builderSelectBtn.classList.toggle('selected', selected);
      builderSelectBtn.setAttribute('aria-pressed', selected ? 'true' : 'false');
      if (state.builderFilters.SelectedCommunities) applyBuilderFilters();
      else updateBuilderFilterPanel();
    });
  }
  return wrap;
}

function builderCombinedSchoolRating(feature) {
  const p = feature && feature.properties ? feature.properties : {};
  const combined = [p.SchoolElementary, p.SchoolMiddle, p.SchoolHigh]
    .flatMap(builderSchoolEntries)
    .map(name => String(name || '').trim())
    .filter(Boolean);
  const unique = [];
  const seen = new Set();
  for (const name of combined) {
    const key = simpleNameKey(name);
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);
    unique.push(name);
  }
  const ratings = unique
    .map(name => builderSchoolRating(name, feature))
    .filter(v => Number.isFinite(v) && v > 0);
  if (!ratings.length) return 'Not Rated';
  return Math.round(avg(ratings));
}

function renderBuilderCard(summary) {
  if (!state.buildersLoaded) return `<div class="builder-card"><b>Builder Subdivisions</b><br>Builder subdivision data is ready. Turn on the Builders layer to load communities.</div>`;
  summary = summary || builderSummary([]);
  const filtered = activeBuilderSubdivisions().length !== state.builders.length;
  const list = summary.communities && summary.communities.length ? `
    <details class="builder-used"${detailOpenAttr('Communities in boundary')}>
      <summary>Communities in boundary</summary>
      ${summary.communities.slice(0, 30).sort((a,b)=>a.name.localeCompare(b.name)).map(c => `<div class="builder-used-row"><span>${c.name}</span><b>${c.builder || '—'}</b></div>`).join('')}
      ${summary.communities.length > 30 ? `<div class="builder-used-note">Showing first 30 of ${summary.communities.length.toLocaleString()} communities.</div>` : ''}
    </details>` : `<div class="builder-used-note">No visible builder subdivisions are physically located inside this boundary.</div>`;
  const startsRows = summary.starts_by_builder && summary.starts_by_builder.length ? `
    <details class="builder-used"${detailOpenAttr('Starts by Builder')}>
      <summary>Starts by Builder</summary>
      ${summary.starts_by_builder.map(b => `<div class="builder-used-row"><span>${b.builder}</span><b>${fmt(Math.round(b.starts))} starts (${Number(b.pct || 0).toFixed(1)}%)</b></div>`).join('')}
    </details>` : `<details class="builder-used"${detailOpenAttr('Starts by Builder')}><summary>Starts by Builder</summary><div class="builder-used-note">No annual starts recorded for visible communities in this boundary.</div></details>`;
  return `<div class="builder-card">
    <div class="builder-head"><b>Builder Subdivisions</b><span>${summary.total.toLocaleString()} visible communities</span></div>
    ${filtered ? `<div class="builder-filter-note">Filtered from ${state.builders.length.toLocaleString()} total communities</div>` : ''}
    <div class="builder-grid">
      <div><span>Active</span><b>${summary.active.toLocaleString()}</b></div>
      <div><span>Future</span><b>${summary.future.toLocaleString()}</b></div>
      <div><span>Builders</span><b>${summary.builders_count.toLocaleString()}</b></div>
      <div><span>Units Remaining</span><b>${fmt(Math.round(summary.units_remaining || 0))}</b></div>
      <div><span>Annual Starts</span><b>${fmt(Math.round(summary.annual_starts || 0))}</b></div>
      <div><span>VDLs</span><b>${fmt(Math.round(summary.vacant_developed_lots || 0))}</b></div>
    </div>
    ${startsRows}
    ${list}
  </div>`;
}

function selectedPinsClusterOptions() {
  return {
    chunkedLoading: true,
    chunkInterval: 120,
    chunkDelay: 30,
    showCoverageOnHover: false,
    spiderfyOnMaxZoom: false,
    zoomToBoundsOnClick: false,
    maxClusterRadius: 48,
    spiderfyDistanceMultiplier: 1.25
  };
}

function enableSelectedPinsSpiderfy(layer) {
  if (!layer || layer._selectedPinsSpiderfyEnabled) return layer;
  layer._selectedPinsSpiderfyEnabled = true;
  // Use click only to reveal overlapping pins. Keep the map's zoom and center
  // unchanged; clicking elsewhere or pressing Escape closes the spider layout.
  layer.on('clusterclick', event => {
    if (event.originalEvent && L.DomEvent) L.DomEvent.stop(event.originalEvent);
    if (event.layer && typeof event.layer.spiderfy === 'function') event.layer.spiderfy();
  });
  return layer;
}

function buildBuilderLayer() {
  const wasVisible = state.builderLayer && state.map && state.map.hasLayer(state.builderLayer);
  if (state.builderLayer && state.map && state.map.hasLayer(state.builderLayer)) state.map.removeLayer(state.builderLayer);
  state.builderMarkerIndex = new Map();
  state.builderLayer = state.builderFilters?.SelectedCommunities
    ? enableSelectedPinsSpiderfy(L.markerClusterGroup(selectedPinsClusterOptions()))
    : L.layerGroup();
  activeBuilderSubdivisions().forEach(feature => {
    const coords = feature.geometry && feature.geometry.coordinates;
    if (!coords || coords.length < 2) return;
    const p = feature.properties || {};
    const displayBuilder = displayBuilderList(p.Builder);
    const primaryBuilder = primaryBuilderForFeature(feature);
    const marker = L.marker([coords[1], coords[0]], { icon: builderIcon(primaryBuilder, p.Status) });
    marker.feature = feature;
    marker._atlasDirectionsLabel = p.Subdivision || 'Builder Subdivision';
    applyScopePinLabel(marker, `${p.Subdivision || p.CommunityName || 'Builder Community'} - ${displayBuilder || '—'}`);
    marker.bindPopup(builderSubdivisionPopupContent(feature), {
      autoPan: false,
      autoPanPadding: [8, 8],
      closeButton: true,
      className: 'builder-subdivision-popup-shell',
      offset: [0, -12]
    });
    enableMarkerHoverPopup(marker);
    marker.on('popupopen', () => {
      requestAnimationFrame(() => requestAnimationFrame(() => positionBuilderHoverPopup(marker)));
    });
    marker.on('click', () => { if (!state.directions.active) selectBuilderSubdivision(feature, false); });
    marker.on('dblclick', () => { if (!state.directions.active) selectBuilderSubdivision(feature, true); });
    state.builderMarkerIndex.set(p.BuilderSubdivisionID, marker);
    state.builderLayer.addLayer(marker);
  });
  if (wasVisible) state.builderLayer.addTo(state.map);
}

function builderNameSort(a, b) {
  const an = displayBuilderName(a.name || a.builder || a);
  const bn = displayBuilderName(b.name || b.builder || b);
  const au = an === '?';
  const bu = bn === '?';
  if (au && !bu) return 1;
  if (!au && bu) return -1;
  const al = /^lennar/i.test(an);
  const bl = /^lennar/i.test(bn);
  if (al && !bl) return -1;
  if (!al && bl) return 1;
  return an.localeCompare(bn);
}

function builderNameOptionsForPanel() {
  if (!state.buildersLoaded) return [];
  const selectedID = state.selected && state.selected.properties ? state.selected.properties.SubmarketID : null;
  const counts = new Map();
  state.builders.forEach(feature => {
    const p = feature.properties || {};
    if (selectedID && p.SubmarketID !== selectedID) return;
    if (!builderMatchesScopeFilters(feature, true)) return;
    builderNamesForFeature(feature).forEach(builder => {
      const key = canonicalBuilderKey(builder);
      const name = displayBuilderName(builder);
      const prior = counts.get(key) || { key, name, count: 0 };
      if (prior.name === '?' && name !== '?') prior.name = name;
      prior.count += 1;
      counts.set(key, prior);
    });
  });
  const selected = (state.builderFilters || {}).BuilderNames || {};
  Object.entries(selected).forEach(([key, checked]) => {
    if (checked && !counts.has(key)) counts.set(key, { key, name: key === '?' ? '?' : (key === 'lennar homes' ? 'Lennar Homes' : key), count: 0 });
  });
  return Array.from(counts.values()).sort(builderNameSort);
}

function renderBuilderNameFilterList() {
  const list = document.getElementById('builderNameFilterList');
  if (!list) return;
  if (!state.buildersLoaded) {
    list.innerHTML = '<div class="builder-name-empty">Load Builder Subdivisions to filter by builder.</div>';
    return;
  }
  const options = builderNameOptionsForPanel();
  const selected = (state.builderFilters || {}).BuilderNames || {};
  const selectedCount = Object.values(selected).filter(Boolean).length;
  const scope = state.selected && state.selected.properties ? `Available in ${state.selected.properties.DisplayName}` : 'All builders in SCOPE';
  if (!options.length) {
    list.innerHTML = `<div class="builder-name-empty">No builders match the current product/status filters. ${scope}.</div>`;
    return;
  }
  list.innerHTML = `
    <div class="builder-name-scope">${scope}</div>
    <div class="builder-name-actions"><button type="button" id="builderNamesClear">Show All</button><button type="button" id="builderNamesOnlyLennar">Lennar Only</button></div>
    ${options.map(opt => `<label class="builder-name-option"><input type="checkbox" class="builder-name-filter" data-builder-name-key="${opt.key}" ${selected[opt.key] ? 'checked' : ''}> <span>${opt.name}</span><b>${opt.count.toLocaleString()}</b></label>`).join('')}
    <div class="builder-name-empty">${selectedCount ? `${selectedCount} builder filter${selectedCount === 1 ? '' : 's'} active.` : 'No builder-specific filter active; showing all builders.'}</div>
  `;
  list.querySelectorAll('.builder-name-filter').forEach(input => {
    input.addEventListener('change', e => {
      const key = e.target.dataset.builderNameKey;
      if (!key) return;
      state.builderFilters.BuilderNames = state.builderFilters.BuilderNames || {};
      state.builderFilters.BuilderNames[key] = e.target.checked;
      applyBuilderFilters();
    });
  });
  const clearBtn = document.getElementById('builderNamesClear');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    state.builderFilters.BuilderNames = {};
    applyBuilderFilters();
  });
  const lennarBtn = document.getElementById('builderNamesOnlyLennar');
  if (lennarBtn) lennarBtn.addEventListener('click', () => {
    const lennar = options.find(opt => /^lennar/i.test(opt.name));
    state.builderFilters.BuilderNames = {};
    if (lennar) state.builderFilters.BuilderNames[lennar.key] = true;
    applyBuilderFilters();
  });
}

function formatPriceLabel(value) {
  if (value === null || value === undefined || value === '') return '';
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

function renderBuilderTierFilterList() {
  const list = document.getElementById('builderTierFilterList');
  if (!list) return;
  if (!state.buildersLoaded) {
    list.innerHTML = '<div class="builder-name-empty">Load Builder Subdivisions to filter by tier.</div>';
    return;
  }
  const selected = (state.builderFilters || {}).TierNames || {};
  const rows = BUILDER_TIER_ORDER.map(key => {
    const cfg = state.builderTierConfig[key] || {};
    const label = cfg.label || key;
    const min = cfg.min === null || cfg.min === undefined ? '' : cfg.min;
    const max = cfg.max === null || cfg.max === undefined ? '' : cfg.max;
    const minLabel = min === '' ? '$0' : `$${formatPriceLabel(min)}`;
    const maxLabel = max === '' ? 'and up' : `to $${formatPriceLabel(max)}`;
    return `<div class="builder-tier-row">
      <label class="builder-tier-toggle"><input type="checkbox" class="builder-tier-filter" data-builder-tier="${key}" ${selected[key] === false ? '' : 'checked'}> <span>${label}</span></label>
      <div class="builder-tier-range">
        <input type="number" min="0" step="1000" class="builder-tier-min" data-builder-tier="${key}" value="${min}">
        <span>to</span>
        <input type="number" min="0" step="1000" class="builder-tier-max" data-builder-tier="${key}" value="${max}" placeholder="∞">
      </div>
      <div class="builder-tier-hint">Price Max ${minLabel} ${maxLabel}</div>
    </div>`;
  }).join('');
  list.innerHTML = `
    <div class="builder-tier-scope">Range is based on community Price Max.</div>
    ${rows}
    <div class="builder-name-empty">Leave all tiers unchecked to show all communities.</div>
  `;
  list.querySelectorAll('.builder-tier-filter').forEach(input => {
    input.addEventListener('change', e => {
      const key = e.target.dataset.builderTier;
      if (!key) return;
      state.builderFilters.TierNames = state.builderFilters.TierNames || {};
      state.builderFilters.TierNames[key] = e.target.checked;
      persistBuilderTierState();
      applyBuilderFilters();
    });
  });
  list.querySelectorAll('.builder-tier-min, .builder-tier-max').forEach(input => {
    input.addEventListener('change', e => {
      const key = e.target.dataset.builderTier;
      if (!key) return;
      state.builderTierConfig[key] = state.builderTierConfig[key] || {};
      const cfg = state.builderTierConfig[key];
      const raw = e.target.value;
      if (e.target.classList.contains('builder-tier-min')) {
        cfg.min = raw === '' ? null : parseCurrencyNumber(raw);
      } else {
        cfg.max = raw === '' ? null : parseCurrencyNumber(raw);
      }
      persistBuilderTierState();
      applyBuilderFilters();
    });
  });
}

function updateBuilderFilterPanel() {
  const panel = document.getElementById('builderFilterPanel');
  if (!panel) return;
  const labelsToggle = document.getElementById('toggleBuilderLabels');
  if (labelsToggle) labelsToggle.checked = !!state.builderLabelsVisible;
  const visibleCount = state.buildersLoaded ? activeBuilderSubdivisions().length : 0;
  panel.classList.toggle('active', !!document.getElementById('toggleBuilders')?.checked);
  renderBuilderNameFilterList();
  renderBuilderTierFilterList();
  const selectedBuilderCount = Object.values((state.builderFilters.BuilderNames || {})).filter(Boolean).length;
  const selectedTierCount = Object.values((state.builderFilters.TierNames || {})).filter(Boolean).length;
  const selectedCommunityCount = state.builderSelectedCommunities.size + state.selectedNewDealIds.size;
  const count = document.getElementById('builderFilterCount');
  if (count) count.textContent = state.buildersLoaded ? `${visibleCount.toLocaleString()} of ${state.builders.length.toLocaleString()} visible${state.builderFilters.SelectedCommunities ? ` • ${selectedCommunityCount.toLocaleString()} selected` : `${selectedBuilderCount ? ` • ${selectedBuilderCount} builder filter${selectedBuilderCount === 1 ? '' : 's'}` : ''}${selectedTierCount !== BUILDER_TIER_ORDER.length ? ` • ${selectedTierCount} tier${selectedTierCount === 1 ? '' : 's'}` : ''}`}` : 'Load Builders';
}

function applyBuilderFilters() {
  if (!state.buildersLoaded) return;
  persistBuilderTierState();
  buildBuilderLayer();
  if (document.getElementById('toggleBuilders') && document.getElementById('toggleBuilders').checked && !state.map.hasLayer(state.builderLayer)) state.builderLayer.addTo(state.map);
  const visibleCount = activeBuilderSubdivisions().length;
  const badge = document.getElementById('builderCountBadge');
  if (badge) badge.textContent = `${visibleCount.toLocaleString()} shown`;
  updateBuilderFilterPanel();
  if (state.submarketLayer) state.submarketLayer.setStyle(styleFeature);
  if (state.selected) renderSelected(state.selected.properties); else renderHomeSummary();
}

async function loadBuilders(showLayer = false) {
  if (!state.buildersLoaded) {
    hydrateBuilderTierState();
    const badge = document.getElementById('builderCountBadge');
    if (badge) badge.textContent = 'Loading...';
    try {
      const [communities, summary] = await Promise.all([
        fetch('data/builder_subdivisions.geojson').then(r => r.json()),
        fetch('data/submarket_builder_summary.json').then(r => r.json())
      ]);
      state.builders = communities.features || [];
      state.builderSummary = summary;
      state.builderExportKml = null;
      state.builderExportKmlCount = 0;
    } catch (err) {
      console.warn('Builder subdivision data not available', err);
      state.builders = [];
      state.builderSummary = { metadata: { status: 'not_built' }, submarkets: {} };
    }
    buildBuilderLayer();
    state.builderExportKml = null;
    state.builderExportKmlCount = 0;
    state.buildersLoaded = true;
    if (badge) badge.textContent = state.builders.length ? `${state.builders.length.toLocaleString()} loaded` : 'No data';
    updateBuilderFilterPanel();
    buildSearchIndex();
    { const input = document.getElementById('searchInput'); if (input) renderSearchResults(input.value || ''); }
    renderRelease(state.metadata);
  }
  if (showLayer && state.builderLayer && !state.map.hasLayer(state.builderLayer)) state.builderLayer.addTo(state.map);
  if (state.selected) renderSelected(state.selected.properties); else renderHomeSummary();
}

function selectBuilderSubdivision(builder, zoomTo = false) {
  if (state.builderLayer && !state.map.hasLayer(state.builderLayer)) state.builderLayer.addTo(state.map);
  const toggle = document.getElementById('toggleBuilders');
  if (toggle) toggle.checked = true;
  const target = state.builderMarkerIndex ? state.builderMarkerIndex.get(builder.properties.BuilderSubdivisionID) : null;
  if (target) {
    if (zoomTo) state.map.setView(target.getLatLng(), Math.max(state.map.getZoom(), 13));
    target.openPopup();
  }
}

function overpassQuery() {
  const [west, south, east, north] = bboxForSubmarkets();
  const bbox = `${south},${west},${north},${east}`;
  const amenity = 'restaurant|fast_food|cafe|food_court|ice_cream|bar|pub|pharmacy';
  const shop = 'supermarket|grocery|wholesale|warehouse|convenience|department_store|mall|clothes|shoes|hardware|doityourself|furniture|electronics|sports|variety_store|discount|general|beauty|bakery|chemist|pharmacy|car|car_parts|mobile_phone|jewelry|florist|gift|optician|pet|toys|books';
  return `[out:json][timeout:90];(
    node["amenity"~"^(${amenity})$"](${bbox});
    way["amenity"~"^(${amenity})$"](${bbox});
    relation["amenity"~"^(${amenity})$"](${bbox});
    node["shop"~"^(${shop})$"](${bbox});
    way["shop"~"^(${shop})$"](${bbox});
    relation["shop"~"^(${shop})$"](${bbox});
  );out center tags;`;
}

function overpassElementToFeature(el) {
  const lon = el.lon !== undefined ? el.lon : el.center && el.center.lon;
  const lat = el.lat !== undefined ? el.lat : el.center && el.center.lat;
  if (lon === undefined || lat === undefined) return null;
  const tags = el.tags || {};
  const category = poiCategory(tags);
  if (category === 'Other') return null;
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [lon, lat] },
    properties: {
      OSMID: `${el.type}/${el.id}`,
      Name: tags.name || tags.brand || 'Unnamed',
      Brand: tags.brand || '',
      Category: category,
      Subcategory: poiSubcategory(tags),
      City: tags['addr:city'] || '',
      State: tags['addr:state'] || '',
      NationalBrand: isNationalBrand(tags),
      Source: 'OpenStreetMap'
    }
  };
}

const LOCAL_POI_CACHE_SCHEMA = 'gulf-coast-atlas-poi-cache-v1';
const LOCAL_POI_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function readLocalPoiCache(layerKey) {
  try {
    const raw = localStorage.getItem(`${LOCAL_POI_CACHE_SCHEMA}:${layerKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.features)) return null;
    if (parsed.cachedAt && (Date.now() - Number(parsed.cachedAt)) > LOCAL_POI_CACHE_TTL_MS) {
      localStorage.removeItem(`${LOCAL_POI_CACHE_SCHEMA}:${layerKey}`);
      return null;
    }
    return parsed.features;
  } catch (err) {
    console.warn(`Could not read ${layerKey} local POI cache`, err);
    return null;
  }
}

function writeLocalPoiCache(layerKey, features) {
  try {
    localStorage.setItem(`${LOCAL_POI_CACHE_SCHEMA}:${layerKey}`, JSON.stringify({ cachedAt: Date.now(), features }));
  } catch (err) {
    // Storage quotas/private browsing should never prevent the live layer from working.
    console.warn(`Could not persist ${layerKey} local POI cache`, err);
  }
}

async function fetchOverpass(query) {
  let lastError = null;
  for (const url of OVERPASS_URLS) {
    try {
      const res = await fetch(url, { method: 'POST', body: query, headers: { 'Content-Type': 'text/plain;charset=UTF-8' } });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      return await res.json();
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Overpass request failed');
}

function setAddressBadge(text) {
  const badge = document.getElementById('addressCountBadge');
  if (badge) badge.textContent = text;
}

function ensureAddressLayer() {
  if (state.addressLayer) return state.addressLayer;
  state.addressLayer = L.layerGroup();
  state.addressLayer.getAttribution = () => '<a href="https://docs.overturemaps.org/attribution" target="_blank">&copy; Overture Maps Foundation</a>, <a href="https://www.openstreetmap.org/copyright" target="_blank">&copy; OpenStreetMap</a>';
  return state.addressLayer;
}

function alignedAddressQueryBounds() {
  const raw = state.map.getBounds().pad(0.18);
  const step = ADDRESS_QUERY_GRID_DEGREES;
  const south = Math.floor(raw.getSouth() / step) * step;
  const west = Math.floor(raw.getWest() / step) * step;
  const north = Math.ceil(raw.getNorth() / step) * step;
  const east = Math.ceil(raw.getEast() / step) * step;
  return { south, west, north, east, key: [south, west, north, east].map(value => value.toFixed(4)).join('|') };
}

function addressOverpassQuery(bounds) {
  return `[out:json][timeout:25];nwr["addr:housenumber"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});out center tags;`;
}

function addressRecordFromElement(element) {
  const lon = element.lon !== undefined ? element.lon : element.center?.lon;
  const lat = element.lat !== undefined ? element.lat : element.center?.lat;
  const tags = element.tags || {};
  const houseNumber = String(tags['addr:housenumber'] || '').trim();
  if (!Number.isFinite(Number(lon)) || !Number.isFinite(Number(lat)) || !houseNumber) return null;
  const street = String(tags['addr:street'] || tags['addr:place'] || '').trim();
  const unit = String(tags['addr:unit'] || '').trim();
  const city = String(tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || tags['addr:hamlet'] || '').trim();
  const stateName = String(tags['addr:state'] || tags['addr:province'] || '').trim();
  const postcode = String(tags['addr:postcode'] || '').trim();
  const lineOne = [houseNumber, street].filter(Boolean).join(' ');
  const locality = [city, stateName, postcode].filter(Boolean).join(', ').replace(/, ([0-9]{5}(?:-[0-9]{4})?)$/, ' $1');
  const fullAddress = [lineOne || `House number ${houseNumber}`, unit ? `Unit ${unit}` : '', locality].filter(Boolean).join(', ');
  const dedupeKey = street
    ? [houseNumber, street, city, postcode].map(value => value.toLowerCase()).join('|')
    : [houseNumber, Number(lat).toFixed(5), Number(lon).toFixed(5)].join('|');
  return { id: `${element.type}/${element.id}`, lat: Number(lat), lon: Number(lon), houseNumber, fullAddress, dedupeKey };
}

function addressTileX(lon, zoom = ADDRESS_TILE_ZOOM) {
  const scale = 2 ** zoom;
  return Math.max(0, Math.min(scale - 1, Math.floor(((Number(lon) + 180) / 360) * scale)));
}

function addressTileY(lat, zoom = ADDRESS_TILE_ZOOM) {
  const scale = 2 ** zoom;
  const limitedLat = Math.max(-85.05112878, Math.min(85.05112878, Number(lat)));
  const radians = limitedLat * Math.PI / 180;
  const value = Math.floor((1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2 * scale);
  return Math.max(0, Math.min(scale - 1, value));
}

function addressTilesForBounds(bounds) {
  const minX = addressTileX(bounds.west);
  const maxX = addressTileX(bounds.east);
  const minY = addressTileY(bounds.north);
  const maxY = addressTileY(bounds.south);
  const tiles = [];
  for (let x = minX; x <= maxX; x += 1) {
    for (let y = minY; y <= maxY; y += 1) tiles.push({ z: ADDRESS_TILE_ZOOM, x, y });
  }
  return tiles;
}

function overtureAddressState(properties = {}) {
  try {
    const levels = JSON.parse(properties.address_levels || '[]');
    const values = Array.isArray(levels) ? levels.map(level => String(level?.value || '').trim()).filter(Boolean) : [];
    return values.find(value => /^[A-Z]{2}$/.test(value)) || '';
  } catch (err) {
    return '';
  }
}

function addressRecordFromOvertureFeature(feature, tile) {
  const geometry = feature.toGeoJSON(tile.x, tile.y, tile.z)?.geometry;
  const coordinates = geometry?.coordinates;
  const properties = feature.properties || {};
  const houseNumber = String(properties.number || '').trim();
  if (geometry?.type !== 'Point' || !Array.isArray(coordinates) || !houseNumber) return null;
  const lon = Number(coordinates[0]);
  const lat = Number(coordinates[1]);
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  const street = String(properties.street || '').trim();
  const unit = String(properties.unit || '').trim();
  const city = String(properties.postal_city || '').trim().toLowerCase().replace(/\b\w/g, letter => letter.toUpperCase());
  const stateName = overtureAddressState(properties);
  const postcode = String(properties.postcode || '').trim();
  const lineOne = [houseNumber, street].filter(Boolean).join(' ');
  const locality = [city, stateName, postcode].filter(Boolean).join(', ').replace(/, ([0-9]{5}(?:-[0-9]{4})?)$/, ' $1');
  const fullAddress = [lineOne || `House number ${houseNumber}`, unit ? `Unit ${unit}` : '', locality].filter(Boolean).join(', ');
  const dedupeKey = street
    ? [houseNumber, street, city, postcode].map(value => value.toLowerCase()).join('|')
    : [houseNumber, lat.toFixed(5), lon.toFixed(5)].join('|');
  return { id: String(properties.id || `${tile.z}/${tile.x}/${tile.y}/${feature.id}`), lat, lon, houseNumber, fullAddress, dedupeKey };
}

async function ensureOvertureAddressArchive() {
  if (state.addressArchivePromise) return state.addressArchivePromise;
  state.addressArchivePromise = (async () => {
    if (!window.AtlasAddressTiles?.PMTiles) throw new Error('Address tile reader is unavailable');
    let release = OVERTURE_ADDRESS_RELEASE_FALLBACK;
    try {
      const response = await fetch(OVERTURE_STAC_URL, { headers: { Accept: 'application/json' } });
      if (response.ok) {
        const catalog = await response.json();
        if (/^\d{4}-\d{2}-\d{2}\.\d+$/.test(String(catalog.latest || ''))) release = catalog.latest;
      }
    } catch (err) {
      console.warn('Could not check the latest Overture address release; using the packaged fallback release.', err);
    }
    const url = `${OVERTURE_ADDRESS_TILES_ROOT}/${encodeURIComponent(release)}/addresses.pmtiles`;
    const archive = new window.AtlasAddressTiles.PMTiles(url);
    await archive.getHeader();
    state.addressArchiveRelease = release;
    return archive;
  })();
  try {
    return await state.addressArchivePromise;
  } catch (err) {
    state.addressArchivePromise = null;
    throw err;
  }
}

async function loadOvertureAddressTile(tile) {
  const key = `${tile.z}/${tile.x}/${tile.y}`;
  if (state.addressTileCache.has(key)) return state.addressTileCache.get(key);
  const loading = (async () => {
    const archive = await ensureOvertureAddressArchive();
    const result = await archive.getZxy(tile.z, tile.x, tile.y);
    if (!result?.data) return [];
    const { VectorTile, PbfReader } = window.AtlasAddressTiles || {};
    if (!VectorTile || !PbfReader) throw new Error('Address vector-tile decoder is unavailable');
    const vectorTile = new VectorTile(new PbfReader(result.data));
    const layer = vectorTile.layers?.address;
    if (!layer) return [];
    const records = [];
    for (let index = 0; index < layer.length; index += 1) {
      const record = addressRecordFromOvertureFeature(layer.feature(index), tile);
      if (record) records.push(record);
    }
    return records;
  })();
  state.addressTileCache.set(key, loading);
  try {
    return await loading;
  } catch (err) {
    state.addressTileCache.delete(key);
    throw err;
  }
}

async function loadResidentialAddressRecords(bounds) {
  try {
    const groups = await Promise.all(addressTilesForBounds(bounds).map(loadOvertureAddressTile));
    return groups.flat().filter(record => record.lat >= bounds.south && record.lat <= bounds.north && record.lon >= bounds.west && record.lon <= bounds.east);
  } catch (err) {
    console.warn('Broader address-point source unavailable; falling back to OpenStreetMap addresses.', err);
    const data = await fetchOverpass(addressOverpassQuery(bounds));
    return (data.elements || []).map(addressRecordFromElement).filter(Boolean);
  }
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  if (!copied) throw new Error('Clipboard copy was not available');
}

function bindAddressCopyPopup(marker, record) {
  const coordinates = `${record.lat.toFixed(6)}, ${record.lon.toFixed(6)}`;
  marker._atlasDirectionsLabel = record.fullAddress;
  marker.bindPopup(`
    <div class="address-copy-popup">
      <div class="address-copy-value">${escapeHtml(record.fullAddress)}</div>
      <div class="address-copy-actions">
        <button type="button" class="address-copy-btn" data-copy-kind="address">Copy Address</button>
        <button type="button" class="address-copy-btn" data-copy-kind="coordinates">Copy Coordinates</button>
      </div>
      <div class="address-copy-status" aria-live="polite"></div>
    </div>
  `, {
    autoClose: true,
    autoPan: false,
    closeButton: true,
    closeOnClick: true,
    className: 'address-copy-popup-shell'
  });
  marker.on('popupopen', event => {
    if (state.directions && state.directions.active) {
      marker.closePopup();
      return;
    }
    const popupElement = event.popup?.getElement();
    const addressButton = popupElement?.querySelector('[data-copy-kind="address"]');
    const coordinatesButton = popupElement?.querySelector('[data-copy-kind="coordinates"]');
    const status = popupElement?.querySelector('.address-copy-status');
    const closeOnMove = () => marker.closePopup();
    const closeOnEscape = keyEvent => {
      if (keyEvent.key === 'Escape') marker.closePopup();
    };
    state.map.once('movestart', closeOnMove);
    document.addEventListener('keydown', closeOnEscape);
    marker.once('popupclose', () => {
      state.map.off('movestart', closeOnMove);
      document.removeEventListener('keydown', closeOnEscape);
    });
    const wireCopyButton = (button, value, successMessage) => {
      if (!button) return;
      button.onclick = async clickEvent => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        button.disabled = true;
        try {
          await copyTextToClipboard(value);
          button.textContent = 'Copied!';
          if (status) status.textContent = successMessage;
        } catch (err) {
          console.warn('Could not copy map information to clipboard', err);
          button.textContent = 'Copy failed';
          if (status) status.textContent = 'Clipboard access was unavailable.';
        }
      };
    };
    wireCopyButton(addressButton, record.fullAddress, 'Address copied to clipboard.');
    wireCopyButton(coordinatesButton, coordinates, 'Coordinates copied to clipboard.');
    ensureDirectionsButton(marker);
    requestAnimationFrame(() => ensureDirectionsButton(marker));
  });
  marker.on('click', event => {
    if (!state.directions || !state.directions.active) return;
    L.DomEvent.stopPropagation(event);
    marker.closePopup();
    handleDirectionsPoint(marker.getLatLng(), record.fullAddress);
  });
}

function renderAddressRecords(records) {
  const layer = ensureAddressLayer();
  layer.clearLayers();
  if (!records.length) {
    setAddressBadge('No addresses');
    return;
  }
  if (records.length > ADDRESS_MAX_MARKERS) {
    setAddressBadge('Zoom closer');
    return;
  }
  const seen = new Set();
  records.forEach(record => {
    if (!record || seen.has(record.dedupeKey)) return;
    seen.add(record.dedupeKey);
    const width = Math.max(22, Math.min(64, 12 + record.houseNumber.length * 7));
    const icon = L.divIcon({
      className: 'address-number-label',
      html: `<span>${escapeHtml(record.houseNumber)}</span>`,
      iconSize: [width, 18],
      iconAnchor: [width / 2, 9]
    });
    const marker = L.marker([record.lat, record.lon], {
      icon,
      pane: 'addressLabelPane',
      keyboard: false,
      bubblingMouseEvents: false,
      zIndexOffset: -200
    });
    marker.bindTooltip(escapeHtml(record.fullAddress), {
      direction: 'top',
      offset: [0, -7],
      opacity: 0.98,
      className: 'address-full-tooltip'
    });
    bindAddressCopyPopup(marker, record);
    layer.addLayer(marker);
  });
  setAddressBadge(`${seen.size.toLocaleString()} shown`);
}

async function refreshAddressLayer() {
  if (!state.addressesEnabled || !state.map) return;
  const layer = ensureAddressLayer();
  if (!state.map.hasLayer(layer)) layer.addTo(state.map);
  if (state.map.getZoom() < ADDRESS_MIN_ZOOM) {
    state.addressRequestId += 1;
    state.addressLastQueryKey = '';
    layer.clearLayers();
    setAddressBadge('Zoom');
    return;
  }
  const bounds = alignedAddressQueryBounds();
  if (bounds.key === state.addressLastQueryKey && layer.getLayers().length) return;
  state.addressLastQueryKey = bounds.key;
  const cached = state.addressCache.get(bounds.key);
  if (cached) {
    renderAddressRecords(cached);
    return;
  }
  const requestId = ++state.addressRequestId;
  setAddressBadge('Loading...');
  try {
    const records = await loadResidentialAddressRecords(bounds);
    if (!state.addressesEnabled || requestId !== state.addressRequestId) return;
    state.addressCache.set(bounds.key, records);
    renderAddressRecords(records);
    if (!records.length) setAddressBadge('No addresses');
  } catch (err) {
    if (!state.addressesEnabled || requestId !== state.addressRequestId) return;
    console.warn('Address layer could not be loaded', err);
    state.addressLastQueryKey = '';
    layer.clearLayers();
    setAddressBadge('Unavailable');
  }
}

function scheduleAddressRefresh() {
  if (!state.addressesEnabled) return;
  clearTimeout(state.addressRefreshTimer);
  state.addressRefreshTimer = setTimeout(() => refreshAddressLayer(), 280);
}

function setAddressesEnabled(enabled) {
  state.addressesEnabled = !!enabled;
  clearTimeout(state.addressRefreshTimer);
  if (!state.addressesEnabled) {
    state.addressRequestId += 1;
    state.addressLastQueryKey = '';
    if (state.addressLayer && state.map.hasLayer(state.addressLayer)) state.map.removeLayer(state.addressLayer);
    setAddressBadge('Zoom');
    return;
  }
  ensureAddressLayer().addTo(state.map);
  scheduleAddressRefresh();
}

function setParcelBadge(text) {
  const badge = document.getElementById('parcelCountBadge');
  if (badge) badge.textContent = text;
}

function parcelBaseStyle() {
  return {
    pane: 'parcelPane',
    color: '#2563eb',
    weight: 1.15,
    opacity: 0.9,
    fillColor: '#60a5fa',
    fillOpacity: 0.045
  };
}

function ensureParcelDimensionLayer() {
  if (!state.parcelDimensionLayer) state.parcelDimensionLayer = L.layerGroup();
  return state.parcelDimensionLayer;
}

function parcelExteriorRings(geometry) {
  if (!geometry || !Array.isArray(geometry.coordinates)) return [];
  if (geometry.type === 'Polygon') return geometry.coordinates[0] ? [geometry.coordinates[0]] : [];
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.map(polygon => polygon?.[0]).filter(Array.isArray);
  }
  return [];
}

function parcelDimensionSegmentKey(a, b) {
  const first = `${Number(a[0]).toFixed(6)},${Number(a[1]).toFixed(6)}`;
  const second = `${Number(b[0]).toFixed(6)},${Number(b[1]).toFixed(6)}`;
  return first < second ? `${first}|${second}` : `${second}|${first}`;
}

function parcelDimensionText(feet) {
  if (!Number.isFinite(feet) || feet <= 0) return '';
  return `${Math.round(feet).toLocaleString()}′`;
}

function clearParcelDimensionLabels(removeLayer = false) {
  state.parcelDimensionLayer?.clearLayers();
  if (removeLayer && state.parcelDimensionLayer && state.map?.hasLayer(state.parcelDimensionLayer)) {
    state.map.removeLayer(state.parcelDimensionLayer);
  }
}

function renderParcelDimensionLabels() {
  const dimensionLayer = ensureParcelDimensionLayer();
  dimensionLayer.clearLayers();
  if (!state.parcelDimensionsEnabled || !state.parcelsEnabled || !state.map || state.map.getZoom() < PARCEL_DETAIL_ZOOM || !state.parcelLayer) {
    if (state.map?.hasLayer(dimensionLayer)) state.map.removeLayer(dimensionLayer);
    return;
  }
  if (!state.map.hasLayer(dimensionLayer)) dimensionLayer.addTo(state.map);

  const seenSegments = new Set();
  const mapBounds = state.map.getBounds().pad(0.05);
  let labelCount = 0;
  state.parcelLayer.eachLayer(parcelLayer => {
    if (labelCount >= PARCEL_DIMENSION_MAX_LABELS) return;
    parcelExteriorRings(parcelLayer.feature?.geometry).forEach(ring => {
      if (!Array.isArray(ring)) return;
      for (let i = 0; i < ring.length - 1 && labelCount < PARCEL_DIMENSION_MAX_LABELS; i += 1) {
        const a = ring[i];
        const b = ring[i + 1];
        if (!Array.isArray(a) || !Array.isArray(b)) continue;
        const aLatLng = L.latLng(Number(a[1]), Number(a[0]));
        const bLatLng = L.latLng(Number(b[1]), Number(b[0]));
        if (!Number.isFinite(aLatLng.lat) || !Number.isFinite(aLatLng.lng) || !Number.isFinite(bLatLng.lat) || !Number.isFinite(bLatLng.lng)) continue;
        const key = parcelDimensionSegmentKey(a, b);
        if (seenSegments.has(key)) continue;
        seenSegments.add(key);

        const aPoint = state.map.latLngToLayerPoint(aLatLng);
        const bPoint = state.map.latLngToLayerPoint(bLatLng);
        const pixelLength = aPoint.distanceTo(bPoint);
        if (pixelLength < 28) continue;
        const midpoint = L.latLng((aLatLng.lat + bLatLng.lat) / 2, (aLatLng.lng + bLatLng.lng) / 2);
        if (!mapBounds.contains(midpoint)) continue;
        const text = parcelDimensionText(aLatLng.distanceTo(bLatLng) * 3.28084);
        if (!text) continue;
        let angle = Math.atan2(bPoint.y - aPoint.y, bPoint.x - aPoint.x) * 180 / Math.PI;
        if (angle > 90) angle -= 180;
        if (angle < -90) angle += 180;
        const icon = L.divIcon({
          className: 'parcel-dimension-label',
          html: `<span class="parcel-dimension-label-inner" style="transform:translate(-50%,-50%) rotate(${angle.toFixed(1)}deg)">${text}</span>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        L.marker(midpoint, { icon, pane: 'parcelDimensionPane', interactive: false, keyboard: false }).addTo(dimensionLayer);
        labelCount += 1;
      }
    });
  });
}

function updateParcelDimensionUI() {
  const toggle = document.getElementById('toggleParcelDimensions');
  if (!toggle) return;
  toggle.checked = !!state.parcelDimensionsEnabled;
  toggle.disabled = !state.parcelsEnabled;
}

function setParcelDimensionsEnabled(enabled) {
  state.parcelDimensionsEnabled = !!enabled;
  updateParcelDimensionUI();
  if (state.parcelDimensionsEnabled) renderParcelDimensionLabels();
  else clearParcelDimensionLabels(true);
}

function parcelCleanValue(value) {
  const text = String(value ?? '').trim();
  return !text || /^(null|undefined|n\/a)$/i.test(text) ? '' : text;
}

function parcelFirstValue(...values) {
  for (const value of values) {
    const clean = parcelCleanValue(value);
    if (clean) return clean;
  }
  return '';
}

function parcelMoney(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? `$${Math.round(number).toLocaleString()}` : '';
}

function parcelDate(value) {
  if (value === null || value === undefined || value === '') return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? parcelCleanValue(value) : date.toLocaleDateString();
}

function parcelAreaText(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return '';
  const rounded = Math.round(number * 100) / 100;
  return `${rounded.toLocaleString(undefined, { maximumFractionDigits: 2 })} acres`;
}

const floridaParcelCounties = Object.freeze({
  // These are the service-specific CO_NO values in Florida Statewide Cadastral,
  // not the standard alphabetical Florida county numbers.
  '13': 'Bay County, FL',
  '17': 'Calhoun County, FL',
  '27': 'Escambia County, FL',
  '40': 'Holmes County, FL',
  '42': 'Jackson County, FL',
  '56': 'Okaloosa County, FL',
  '67': 'Santa Rosa County, FL',
  '76': 'Walton County, FL',
  '77': 'Washington County, FL'
});

function parcelAddressLine(...parts) {
  return parts.map(parcelCleanValue).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

function parcelPopupRecord(feature, layer) {
  const p = feature?.properties || {};
  const sourceKey = p.__parcelSourceKey || '';
  const center = layer?.getBounds?.().getCenter?.() || state.map?.getCenter?.();
  const coordinates = center && Number.isFinite(center.lat) && Number.isFinite(center.lng)
    ? `${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}`
    : '';

  if (sourceKey === 'florida') {
    const addressLine = parcelAddressLine(p.PHY_ADDR1, p.PHY_ADDR2);
    const locality = [parcelCleanValue(p.PHY_CITY), 'FL', parcelCleanValue(p.PHY_ZIPCD)].filter(Boolean).join(' ');
    const ownerMailing = [
      parcelAddressLine(p.OWN_ADDR1, p.OWN_ADDR2),
      [parcelCleanValue(p.OWN_CITY), parcelCleanValue(p.OWN_STATE), parcelCleanValue(p.OWN_ZIPCD)].filter(Boolean).join(' ')
    ].filter(Boolean).join(', ');
    const squareFeet = Number(p.LND_SQFOOT);
    const assessed = Math.max(Number(p.AV_SD) || 0, Number(p.AV_NSD) || 0);
    const countyCode = String(p.CO_NO ?? '').padStart(2, '0');
    return {
      source: 'Florida Department of Revenue',
      county: floridaParcelCounties[countyCode] || 'Florida',
      parcelId: parcelFirstValue(p.PARCEL_ID, p.PARCELNO, p.ALT_KEY),
      account: parcelCleanValue(p.ALT_KEY),
      address: [addressLine, locality].filter(Boolean).join(', '),
      city: parcelCleanValue(p.PHY_CITY),
      owner: parcelCleanValue(p.OWN_NAME),
      mailingAddress: ownerMailing,
      coordinates,
      acreage: parcelAreaText(squareFeet > 0 ? squareFeet / 43560 : null),
      landUse: parcelFirstValue(p.PA_UC, p.DOR_UC),
      marketValue: parcelMoney(p.JV),
      assessedValue: parcelMoney(assessed),
      landValue: parcelMoney(p.LND_VAL),
      yearBuilt: Number(p.ACT_YR_BLT) > 0 ? String(Math.round(Number(p.ACT_YR_BLT))) : '',
      buildingArea: Number(p.TOT_LVG_AR) > 0 ? `${Math.round(Number(p.TOT_LVG_AR)).toLocaleString()} sq ft` : '',
      lastSale: [parcelMoney(p.SALE_PRC1), parcelCleanValue(p.SALE_MO1), parcelCleanValue(p.SALE_YR1)].filter(Boolean).join(' · '),
      deed: [parcelCleanValue(p.OR_BOOK1) && `Book ${parcelCleanValue(p.OR_BOOK1)}`, parcelCleanValue(p.OR_PAGE1) && `Page ${parcelCleanValue(p.OR_PAGE1)}`].filter(Boolean).join(', '),
      legalDescription: parcelCleanValue(p.S_LEGAL)
    };
  }

  if (sourceKey === 'baldwin') {
    const mailingAddress = [
      parcelAddressLine(p.MailAdd1, p.MailAdd2, p.MailAdd3),
      [parcelCleanValue(p.MailCity), parcelCleanValue(p.MailState), parcelCleanValue(p.MailZip1)].filter(Boolean).join(' ')
    ].filter(Boolean).join(', ');
    return {
      source: 'Baldwin County Revenue Commission',
      county: 'Baldwin County, AL',
      parcelId: parcelFirstValue(p.PID, p.PARCELID, p.PIN),
      account: parcelFirstValue(p.PPIN, p.PIN),
      address: parcelAddressLine(p.SitusAddNumber, p.SitusAddName),
      city: p.__parcelCityResolved ? parcelCleanValue(p.__parcelCity) || 'Unincorporated Baldwin County' : 'Loading…',
      owner: parcelCleanValue(p.Owner),
      previousOwner: parcelCleanValue(p.PreviousOwner),
      mailingAddress,
      coordinates,
      acreage: parcelAreaText(parcelFirstValue(p.CalcAcres, p.DeededAcres)),
      landUse: parcelFirstValue(p.ImpDescrip, p.PropertyClass, p.PropertySubClass),
      marketValue: parcelMoney(p.TTV),
      assessedValue: parcelMoney(p.TAV),
      landValue: parcelMoney(p.CLandValue),
      improvementValue: parcelMoney(p.CImpValue),
      subdivision: parcelFirstValue(p.Subdivision, p.Neighborhood),
      zoning: [parcelCleanValue(p.ZoningCode), parcelCleanValue(p.ZoningDesc)].filter(Boolean).join(' · '),
      taxDistrict: parcelCleanValue(p.TaxDist),
      taxYear: Number(p.TaxYearDue) > 0 ? String(Math.round(Number(p.TaxYearDue))) : '',
      taxDue: parcelMoney(p.TotalTaxDue),
      deed: [parcelCleanValue(p.DeedBook) && `Book ${parcelCleanValue(p.DeedBook)}`, parcelCleanValue(p.DeedPage) && `Page ${parcelCleanValue(p.DeedPage)}`, parcelDate(p.DeedRecorded)].filter(Boolean).join(' · '),
      legalDescription: parcelCleanValue(p.LegalDescription)
    };
  }

  return {
    source: 'Mobile County Revenue Commission',
    county: 'Mobile County, AL',
    parcelId: parcelFirstValue(p.Parcel_Number, p.ParcelNo, p.KeyNum),
    account: parcelFirstValue(p.Account_Number, p.KeyNum),
    address: [parcelAddressLine(p.PropAddr1, p.PropAddr2), parcelAddressLine(p.PropCity, p.PropState, p.PropZip)].filter(Boolean).join(', '),
    city: parcelCleanValue(p.PropCity),
    owner: parcelAddressLine(p.Name1, p.Name2),
    coordinates,
    acreage: parcelAreaText(p.Acreage),
    buildingArea: Number(p.Sqft) > 0 ? `${Math.round(Number(p.Sqft)).toLocaleString()} sq ft` : ''
  };
}

function parcelPopupRow(label, value) {
  const clean = parcelCleanValue(value);
  return clean ? `<p><b>${escapeHtml(label)}:</b> ${escapeHtml(clean)}</p>` : '';
}

function parcelPopupHtml(feature, layer) {
  const record = parcelPopupRecord(feature, layer);
  const parcelRows = [
    parcelPopupRow('Parcel ID', record.parcelId),
    parcelPopupRow('Account', record.account),
    parcelPopupRow('Property Address', record.address),
    parcelPopupRow('City', record.city),
    parcelPopupRow('County', record.county),
    parcelPopupRow('Coordinates', record.coordinates),
    parcelPopupRow('Acreage', record.acreage),
    parcelPopupRow('Land Use', record.landUse),
    parcelPopupRow('Market Value', record.marketValue),
    parcelPopupRow('Assessed Value', record.assessedValue),
    parcelPopupRow('Land Value', record.landValue),
    parcelPopupRow('Improvement Value', record.improvementValue),
    parcelPopupRow('Last Sale', record.lastSale),
    parcelPopupRow('Deed', record.deed),
    parcelPopupRow('Year Built', record.yearBuilt),
    parcelPopupRow('Building Area', record.buildingArea),
    parcelPopupRow('Subdivision', record.subdivision),
    parcelPopupRow('Zoning', record.zoning),
    parcelPopupRow('Tax District', record.taxDistrict),
    parcelPopupRow('Tax Year', record.taxYear),
    parcelPopupRow('Tax Due', record.taxDue),
    parcelPopupRow('Legal Description', record.legalDescription),
    parcelPopupRow('Water Source', record.waterSource),
    parcelPopupRow('Source', record.source)
  ].join('');
  const ownerRows = [
    parcelPopupRow('Owner', record.owner),
    parcelPopupRow('Previous Owner', record.previousOwner),
    parcelPopupRow('Mailing Address', record.mailingAddress),
    parcelPopupRow('Phone', record.phone),
    parcelPopupRow('Email', record.email)
  ].join('');
  return `<div class="builder-popup parcel-popup">
    <h3>${escapeHtml(record.address || 'Parcel Details')}</h3>
    <section class="parcel-popup-section parcel-popup-parcel">
      <div class="parcel-popup-section-title">Parcel Information</div>
      ${parcelRows}
    </section>
    ${ownerRows ? `<section class="parcel-popup-section parcel-popup-owner">
      <div class="parcel-popup-section-title">Owner Information</div>
      ${ownerRows}
    </section>` : ''}
  </div>`;
}

async function resolveBaldwinParcelCity(feature, layer) {
  const p = feature?.properties || {};
  if (p.__parcelSourceKey !== 'baldwin' || p.__parcelCityResolved) return;
  const center = layer?.getBounds?.().getCenter?.();
  if (!center) return;
  const cacheKey = `${center.lat.toFixed(5)},${center.lng.toFixed(5)}`;
  if (state.parcelCityCache.has(cacheKey)) {
    p.__parcelCity = state.parcelCityCache.get(cacheKey);
    p.__parcelCityResolved = true;
    return;
  }
  const params = new URLSearchParams({
    where: '1=1',
    geometry: `${center.lng},${center.lat}`,
    geometryType: 'esriGeometryPoint',
    inSR: '4326',
    spatialRel: 'esriSpatialRelIntersects',
    outFields: 'EntityName',
    returnGeometry: 'false',
    resultRecordCount: '1',
    f: 'json'
  });
  try {
    const response = await fetch(`${BALDWIN_CITY_LIMITS_QUERY_URL}?${params.toString()}`);
    if (!response.ok) throw new Error(`City lookup returned HTTP ${response.status}`);
    const data = await response.json();
    const city = parcelCleanValue(data?.features?.[0]?.attributes?.EntityName);
    state.parcelCityCache.set(cacheKey, city);
    while (state.parcelCityCache.size > 300) state.parcelCityCache.delete(state.parcelCityCache.keys().next().value);
    p.__parcelCity = city;
    p.__parcelCityResolved = true;
  } catch (err) {
    console.warn('Baldwin parcel city could not be resolved', err);
    p.__parcelCity = '';
    p.__parcelCityResolved = true;
  }
}

function clearParcelSelection(closePopup = false) {
  if (state.parcelSelectedLayer && state.parcelLayer) {
    try { state.parcelLayer.resetStyle(state.parcelSelectedLayer); } catch (_) {}
  }
  state.parcelSelectedLayer = null;
  if (closePopup && state.map) state.map.closePopup();
}

function ensureParcelLayer() {
  if (state.parcelLayer) return state.parcelLayer;
  state.parcelLayer = L.geoJSON(null, {
    pane: 'parcelPane',
    bubblingMouseEvents: false,
    style: parcelBaseStyle,
    onEachFeature: (feature, layer) => {
      layer.bindPopup(() => parcelPopupHtml(feature, layer), {
        autoPan: false,
        closeButton: true,
        className: 'builder-subdivision-popup-shell',
        maxWidth: 340
      });
      layer.on('mouseover', () => {
        if (state.parcelSelectedLayer !== layer) layer.setStyle({ color: '#0f3f8c', weight: 2.1, fillOpacity: 0.1 });
      });
      layer.on('mouseout', () => {
        if (state.parcelSelectedLayer !== layer) state.parcelLayer?.resetStyle(layer);
      });
      layer.on('click', event => {
        if (state.directions?.active) { handleDirectionsMapClick(event.latlng); return; }
        if (state.newDealsAddMode) { handleNewDealMapClick(event.latlng); return; }
        if (marketSnapshotModeActive() && state.marketSnapshot.radiusMiles) { handleMarketSnapshotPoint(event.latlng); return; }
        if (marketQuickviewModeActive() && state.marketQuickview.radiusMiles) { handleMarketQuickviewPoint(event.latlng); return; }
        clearParcelSelection(false);
        state.parcelSelectedLayer = layer;
        layer.setStyle({ color: '#f97316', weight: 3, fillColor: '#fb923c', fillOpacity: 0.15 });
        layer.bringToFront?.();
      });
      layer.on('popupclose', () => {
        if (state.parcelSelectedLayer === layer) clearParcelSelection(false);
      });
      layer.on('popupopen', async () => {
        if (feature?.properties?.__parcelSourceKey !== 'baldwin' || feature.properties.__parcelCityResolved) return;
        await resolveBaldwinParcelCity(feature, layer);
        if (layer.isPopupOpen?.()) layer.setPopupContent(parcelPopupHtml(feature, layer));
      });
    }
  });
  state.parcelLayer.getAttribution = () => 'Parcel data: Florida DOR, Baldwin County, and Mobile County Revenue Commission';
  return state.parcelLayer;
}

function parcelQueryBounds() {
  const bounds = state.map.getBounds();
  const south = bounds.getSouth();
  const west = bounds.getWest();
  const north = bounds.getNorth();
  const east = bounds.getEast();
  return {
    south, west, north, east,
    key: `detail-v2|${state.map.getZoom()}|${[south, west, north, east].map(value => value.toFixed(5)).join('|')}`
  };
}

function openParcelPersistentCache() {
  if (!('indexedDB' in window)) return Promise.resolve(null);
  if (state.parcelPersistentCachePromise) return state.parcelPersistentCachePromise;
  state.parcelPersistentCachePromise = new Promise(resolve => {
    const request = indexedDB.open(PARCEL_CACHE_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PARCEL_CACHE_STORE_NAME)) db.createObjectStore(PARCEL_CACHE_STORE_NAME, { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
  return state.parcelPersistentCachePromise;
}

async function readParcelPersistentCache(key) {
  const db = await openParcelPersistentCache();
  if (!db) return null;
  return new Promise(resolve => {
    const transaction = db.transaction(PARCEL_CACHE_STORE_NAME, 'readonly');
    const request = transaction.objectStore(PARCEL_CACHE_STORE_NAME).get(key);
    request.onsuccess = () => {
      const record = request.result;
      if (!record || Date.now() - Number(record.savedAt || 0) > PARCEL_CACHE_MAX_AGE_MS) return resolve(null);
      resolve(record.result || null);
    };
    request.onerror = () => resolve(null);
  });
}

async function writeParcelPersistentCache(key, result) {
  const db = await openParcelPersistentCache();
  if (!db) return;
  await new Promise(resolve => {
    const transaction = db.transaction(PARCEL_CACHE_STORE_NAME, 'readwrite');
    transaction.objectStore(PARCEL_CACHE_STORE_NAME).put({ key, savedAt: Date.now(), result });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => resolve();
    transaction.onabort = () => resolve();
  });
}

function drawParcelOverviewGeometry(context, geometry, coords, tileOrigin, map) {
  const polygons = geometry?.type === 'Polygon' ? [geometry.coordinates] : geometry?.type === 'MultiPolygon' ? geometry.coordinates : [];
  polygons.forEach(polygon => polygon.forEach(ring => {
    if (!Array.isArray(ring) || ring.length < 2) return;
    context.beginPath();
    ring.forEach((coordinate, index) => {
      const point = map.project(L.latLng(coordinate[1], coordinate[0]), coords.z).subtract(tileOrigin);
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.closePath();
    context.fill();
    context.stroke();
  }));
}

function createParcelOverviewGridLayer(source) {
  const ParcelOverviewGrid = L.GridLayer.extend({
    createTile(coords, done) {
      const tile = document.createElement('canvas');
      const tileSize = this.getTileSize();
      tile.width = tileSize.x;
      tile.height = tileSize.y;
      const controller = new AbortController();
      tile._parcelAbortController = controller;
      const tileOrigin = coords.scaleBy(tileSize);
      const northwest = this._map.unproject(tileOrigin, coords.z);
      const southeast = this._map.unproject(tileOrigin.add(tileSize), coords.z);
      const context = tile.getContext('2d');
      context.strokeStyle = 'rgba(37, 99, 235, 0.88)';
      context.fillStyle = 'rgba(96, 165, 250, 0.035)';
      context.lineWidth = 0.85;

      (async () => {
        try {
          let offset = 0;
          let keepLoading = true;
          while (keepLoading && offset < 4000) {
            const params = new URLSearchParams({
              where: '1=1',
              geometry: `${northwest.lng},${southeast.lat},${southeast.lng},${northwest.lat}`,
              geometryType: 'esriGeometryEnvelope',
              inSR: '4326',
              spatialRel: 'esriSpatialRelIntersects',
              outFields: 'OBJECTID',
              returnGeometry: 'true',
              outSR: '4326',
              geometryPrecision: '5',
              resultOffset: String(offset),
              resultRecordCount: '2000',
              f: 'geojson'
            });
            const response = await fetch(`${source.url}?${params.toString()}`, { signal: controller.signal });
            if (!response.ok) throw new Error(`${source.label} overview returned HTTP ${response.status}`);
            const data = await response.json();
            if (data.error) throw new Error(data.error.message || `${source.label} overview returned a service error`);
            const features = Array.isArray(data.features) ? data.features : [];
            features.forEach(feature => drawParcelOverviewGeometry(context, feature.geometry, coords, tileOrigin, this._map));
            const exceeded = !!(data.exceededTransferLimit || data.properties?.exceededTransferLimit);
            keepLoading = exceeded || features.length === 2000;
            if (!features.length) keepLoading = false;
            offset += features.length;
          }
          done(null, tile);
        } catch (err) {
          if (err?.name !== 'AbortError') console.warn('Parcel overview tile could not be loaded', err);
          done(null, tile);
        }
      })();
      return tile;
    }
  });
  const layer = new ParcelOverviewGrid({
    pane: 'parcelOverviewPane',
    minZoom: PARCEL_MIN_ZOOM,
    // Overzoom the outline tiles at the closest levels instead of asking
    // county servers for ever-smaller geometry-only query envelopes.
    maxNativeZoom: 18,
    updateWhenIdle: true,
    updateWhenZooming: false,
    keepBuffer: 1,
    attribution: `Parcel data: ${source.label}`
  });
  layer.on('tileunload', event => event.tile?._parcelAbortController?.abort());
  return layer;
}

function showParcelOverview(source) {
  if (!source || !state.map) return;
  if (!state.parcelOverviewLayer || state.parcelOverviewSourceKey !== source.key) {
    if (state.parcelOverviewLayer && state.map.hasLayer(state.parcelOverviewLayer)) state.map.removeLayer(state.parcelOverviewLayer);
    state.parcelOverviewLayer = createParcelOverviewGridLayer(source);
    state.parcelOverviewSourceKey = source.key;
  }
  if (!state.map.hasLayer(state.parcelOverviewLayer)) state.parcelOverviewLayer.addTo(state.map);
}

function hideParcelOverview() {
  if (state.parcelOverviewLayer && state.map?.hasLayer(state.parcelOverviewLayer)) state.map.removeLayer(state.parcelOverviewLayer);
}

async function fetchParcelAtPoint(source, latlng, signal) {
  const params = new URLSearchParams({
    where: '1=1',
    geometry: JSON.stringify({ x: latlng.lng, y: latlng.lat, spatialReference: { wkid: 4326 } }),
    geometryType: 'esriGeometryPoint',
    inSR: '4326',
    spatialRel: 'esriSpatialRelIntersects',
    outFields: source.outFields,
    returnGeometry: 'true',
    outSR: '4326',
    geometryPrecision: '6',
    f: 'geojson'
  });
  const response = await fetch(`${source.url}?${params.toString()}`, { signal });
  if (!response.ok) throw new Error(`${source.label} returned HTTP ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(data.error.message || `${source.label} returned a service error`);
  const feature = Array.isArray(data.features) ? data.features[0] : null;
  if (feature) {
    feature.properties = feature.properties || {};
    feature.properties.__parcelSourceKey = source.key;
  }
  return feature;
}

function canSelectOverviewParcel() {
  const zoom = state.map?.getZoom();
  return state.parcelsEnabled && zoom >= PARCEL_MIN_ZOOM &&
    (zoom < PARCEL_DETAIL_ZOOM ||
      (state.parcelOverviewLayer && state.map.hasLayer(state.parcelOverviewLayer)));
}

function cancelParcelOverviewClick() {
  state.parcelOverviewClickController?.abort();
  state.parcelOverviewClickController = null;
}

async function handleParcelOverviewClick(latlng) {
  if (!canSelectOverviewParcel()) return;
  cancelParcelOverviewClick();
  const pointBounds = { west: latlng.lng, east: latlng.lng, south: latlng.lat, north: latlng.lat };
  const suggestedSources = parcelSourcesForBounds(pointBounds);
  const displayedSource = PARCEL_SOURCES.find(source => source.key === state.parcelOverviewSourceKey);
  const preferred = displayedSource || suggestedSources[0];
  const controller = new AbortController();
  state.parcelOverviewClickController = controller;
  const timeout = setTimeout(() => controller.abort(), 10000);
  setParcelBadge('Finding parcel…');
  try {
    const query = source => fetchParcelAtPoint(source, latlng, controller.signal);
    let feature = preferred ? await query(preferred).catch(() => null) : null;
    if (!feature && !controller.signal.aborted) {
      feature = await Promise.any(PARCEL_SOURCES.filter(source => source !== preferred).map(async source => {
        const match = await query(source);
        if (!match) throw new Error('No parcel at this point');
        return match;
      })).catch(() => null);
    }
    if (state.parcelOverviewClickController !== controller || !canSelectOverviewParcel()) return;
    if (!feature) {
      setParcelBadge(controller.signal.aborted ? 'Try again' : 'No parcel here');
      return;
    }
    setParcelBadge('Click a parcel');
    const layerGroup = ensureParcelLayer();
    clearParcelSelection(true);
    layerGroup.clearLayers();
    if (!state.map.hasLayer(layerGroup)) layerGroup.addTo(state.map);
    layerGroup.addData(feature);
    const selectedLayer = layerGroup.getLayers()[0];
    if (!selectedLayer) return;
    state.parcelSelectedLayer = selectedLayer;
    selectedLayer.setStyle({ color: '#f97316', weight: 3, fillColor: '#fb923c', fillOpacity: 0.15 });
    selectedLayer.bringToFront?.();
    selectedLayer.openPopup(latlng);
  } catch (err) {
    if (state.parcelOverviewClickController !== controller) return;
    console.warn('Parcel details could not be loaded', err);
    setParcelBadge('Try again');
  } finally {
    clearTimeout(timeout);
    if (state.parcelOverviewClickController === controller) cancelParcelOverviewClick();
  }
}

async function fetchParcelSource(source, bounds, signal) {
  const params = new URLSearchParams({
    where: '1=1',
    geometry: `${bounds.west},${bounds.south},${bounds.east},${bounds.north}`,
    geometryType: 'esriGeometryEnvelope',
    inSR: '4326',
    spatialRel: 'esriSpatialRelIntersects',
    outFields: source.outFields,
    returnGeometry: 'true',
    outSR: '4326',
    geometryPrecision: '6',
    resultRecordCount: '2000',
    f: 'geojson'
  });
  let timeoutId = null;
  try {
    const response = await Promise.race([
      fetch(`${source.url}?${params.toString()}`, { signal, headers: { Accept: 'application/geo+json, application/json' } }),
      new Promise((_, reject) => { timeoutId = setTimeout(() => reject(new Error(`${source.label} timed out`)), 15000); })
    ]);
    if (!response.ok) throw new Error(`${source.label} returned HTTP ${response.status}`);
    const data = await response.json();
    if (data.error) throw new Error(data.error.message || `${source.label} returned a service error`);
    if (!Array.isArray(data.features)) throw new Error(`${source.label} did not return parcel features`);
    data.features.forEach(feature => {
      feature.properties = feature.properties || {};
      feature.properties.__parcelSourceKey = source.key;
    });
    return {
      features: data.features,
      exceeded: !!(data.exceededTransferLimit || data.properties?.exceededTransferLimit)
    };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

function parcelSourcesForBounds(bounds) {
  const point = [(bounds.west + bounds.east) / 2, (bounds.south + bounds.north) / 2];
  const submarket = (state.features || []).find(feature => pointInFeature(point, feature));
  const name = String(submarket?.properties?.DisplayName || '').toLowerCase();
  const hub = String(submarket?.properties?.Hub || '').toLowerCase();
  if (name.includes('mobile')) return PARCEL_SOURCES.filter(source => source.key === 'mobile');
  if (name.includes('baldwin')) return PARCEL_SOURCES.filter(source => source.key === 'baldwin');
  if (hub && !hub.includes('alabama')) return PARCEL_SOURCES.filter(source => source.key === 'florida');
  return PARCEL_SOURCES;
}

async function loadVisibleParcels(bounds, signal) {
  const sources = parcelSourcesForBounds(bounds);
  const query = candidates => Promise.allSettled(candidates.map(source => fetchParcelSource(source, bounds, signal)));
  const results = await query(sources);
  if (!signal.aborted && sources.length < PARCEL_SOURCES.length &&
      !results.some(result => result.status === 'fulfilled' && result.value.features.length)) {
    results.push(...await query(PARCEL_SOURCES.filter(source => !sources.includes(source))));
  }
  if (signal.aborted) throw new DOMException('Parcel request was cancelled', 'AbortError');
  const fulfilled = results.filter(result => result.status === 'fulfilled');
  if (!fulfilled.length) {
    const message = results.find(result => result.status === 'rejected')?.reason?.message;
    throw new Error(message || 'No parcel service was available');
  }
  const features = [];
  let exceeded = false;
  fulfilled.forEach(result => {
    features.push(...result.value.features);
    exceeded = exceeded || result.value.exceeded;
  });
  const seen = new Set();
  return {
    exceeded,
    features: features.filter(feature => {
      const p = feature.properties || {};
      if (!['Polygon', 'MultiPolygon'].includes(feature.geometry?.type)) return false;
      const id = parcelFirstValue(p.PARCEL_ID, p.PARCELNO, p.PARCEL_NUM, p.PAR_NUM, p.Parcel_Number, p.ParcelNo, p.PID, p.OBJECTID, p.OBJECTID_1, feature.id);
      const key = `${p.__parcelSourceKey || ''}:${id}`;
      if (!id) return true; // Keep usable geometry even when the service omits the ID.
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
  };
}

function hasUsableParcelDetails(result) {
  return result?.features?.length > 0 && result.features.length <= PARCEL_MAX_FEATURES;
}

function renderParcelFeatures(result, queryKey) {
  const layer = ensureParcelLayer();
  cancelParcelOverviewClick();
  clearParcelSelection(true);
  layer.clearLayers();
  clearParcelDimensionLabels(false);
  const features = result.features;
  layer.addData({ type: 'FeatureCollection', features });
  state.parcelLastQueryKey = queryKey;
  hideParcelOverview();
  renderParcelDimensionLabels();
  setParcelBadge(result.exceeded ? `${features.length.toLocaleString()}+ shown` : `${features.length.toLocaleString()} shown`);
}

function cancelParcelDetailRequest() {
  state.parcelRequestId += 1;
  state.parcelPendingQueryKey = '';
  state.parcelAbortController?.abort();
  state.parcelAbortController = null;
}

function showParcelDetailFallback(bounds) {
  showParcelOverview(parcelSourcesForBounds(bounds)[0]);
  setParcelBadge('Click a parcel');
}

async function refreshParcelLayer() {
  if (!state.parcelsEnabled || !state.map) return;
  const layer = ensureParcelLayer();
  if (!state.map.hasLayer(layer)) layer.addTo(state.map);
  if (state.map.getZoom() < PARCEL_MIN_ZOOM) {
    cancelParcelDetailRequest();
    state.parcelLastQueryKey = '';
    cancelParcelOverviewClick();
    hideParcelOverview();
    layer.clearLayers();
    clearParcelDimensionLabels(true);
    clearParcelSelection(true);
    setParcelBadge('Zoom');
    return;
  }
  const bounds = parcelQueryBounds();
  if (state.map.getZoom() < PARCEL_DETAIL_ZOOM) {
    cancelParcelDetailRequest();
    state.parcelLastQueryKey = '';
    if (!state.parcelSelectedLayer) layer.clearLayers();
    clearParcelDimensionLabels(true);
    showParcelOverview(parcelSourcesForBounds(bounds)[0]);
    if (!state.parcelOverviewClickController) setParcelBadge('Click a parcel');
    return;
  }
  if (bounds.key === state.parcelPendingQueryKey) return;
  cancelParcelDetailRequest();
  if (bounds.key === state.parcelLastQueryKey && layer.getLayers().length) {
    hideParcelOverview();
    renderParcelDimensionLabels();
    return;
  }
  const cached = state.parcelCache.get(bounds.key);
  if (hasUsableParcelDetails(cached)) {
    renderParcelFeatures(cached, bounds.key);
    return;
  }
  // Keep the overview visible while detail loads. A failed or empty response
  // should leave outlines on the map, with point lookup still available.
  const requestId = state.parcelRequestId;
  const controller = new AbortController();
  state.parcelAbortController = controller;
  state.parcelPendingQueryKey = bounds.key;
  setParcelBadge('Loading...');
  try {
    const persistent = await readParcelPersistentCache(bounds.key);
    if (!state.parcelsEnabled || requestId !== state.parcelRequestId || controller.signal.aborted) return;
    if (hasUsableParcelDetails(persistent)) {
      state.parcelCache.set(bounds.key, persistent);
      renderParcelFeatures(persistent, bounds.key);
      return;
    }
    const result = await loadVisibleParcels(bounds, controller.signal);
    if (!state.parcelsEnabled || requestId !== state.parcelRequestId) return;
    if (!hasUsableParcelDetails(result)) {
      showParcelDetailFallback(bounds);
      return;
    }
    state.parcelCache.set(bounds.key, result);
    while (state.parcelCache.size > 12) state.parcelCache.delete(state.parcelCache.keys().next().value);
    writeParcelPersistentCache(bounds.key, result).catch(() => {});
    renderParcelFeatures(result, bounds.key);
  } catch (err) {
    if (err?.name === 'AbortError' || !state.parcelsEnabled || requestId !== state.parcelRequestId) return;
    console.warn('Parcel View could not be loaded', err);
    showParcelDetailFallback(bounds);
  } finally {
    if (requestId === state.parcelRequestId) {
      state.parcelPendingQueryKey = '';
      state.parcelAbortController = null;
    }
  }
}

function scheduleParcelRefresh() {
  if (!state.parcelsEnabled) return;
  clearTimeout(state.parcelRefreshTimer);
  state.parcelRefreshTimer = setTimeout(() => refreshParcelLayer(), 350);
}

function setParcelsEnabled(enabled) {
  state.parcelsEnabled = !!enabled;
  clearTimeout(state.parcelRefreshTimer);
  if (!state.parcelsEnabled) {
    cancelParcelDetailRequest();
    cancelParcelOverviewClick();
    state.parcelLastQueryKey = '';
    clearParcelSelection(true);
    clearParcelDimensionLabels(true);
    hideParcelOverview();
    if (state.parcelLayer && state.map.hasLayer(state.parcelLayer)) state.map.removeLayer(state.parcelLayer);
    setParcelBadge('Zoom');
    if (state.parcelReturnTheme) {
      const restoreTheme = state.parcelReturnTheme;
      state.parcelReturnTheme = '';
      const themeSelect = document.getElementById('mapThemeSelect');
      if (themeSelect) themeSelect.value = restoreTheme;
      setMapTheme(restoreTheme);
    }
    updateParcelDimensionUI();
    return;
  }
  state.parcelReturnTheme = state.mapTheme || 'hub';
  const themeSelect = document.getElementById('mapThemeSelect');
  if (themeSelect) themeSelect.value = 'clear';
  setMapTheme('clear', { preserveReturn: true });
  ensureParcelLayer().addTo(state.map);
  updateParcelDimensionUI();
  scheduleParcelRefresh();
}

async function loadPOIs(showLayer = false) {
  if (state.poisLoaded) {
    if (showLayer && !state.poiLayer) buildPOILayer();
    if (showLayer && state.poiLayer && !state.map.hasLayer(state.poiLayer)) state.poiLayer.addTo(state.map);
    return;
  }
  if (state.poisLoadPromise) {
    await state.poisLoadPromise;
    if (showLayer && !state.poiLayer) buildPOILayer();
    if (showLayer && state.poiLayer && !state.map.hasLayer(state.poiLayer)) state.poiLayer.addTo(state.map);
    return;
  }
  state.poisLoadPromise = (async () => {
    const badge = document.getElementById('retailCountBadge');
    if (badge) badge.textContent = 'Preloading...';
    let features = readLocalPoiCache('retail');
    if (!features) {
      const data = await fetchOverpass(overpassQuery());
      const seen = new Set();
      features = (data.elements || []).map(overpassElementToFeature).filter(Boolean).filter(f => {
        if (seen.has(f.properties.OSMID)) return false;
        seen.add(f.properties.OSMID);
        assignPoiToSubmarket(f);
        return !!f.properties.SubmarketID;
      });
      writeLocalPoiCache('retail', features);
    }
    state.pois = features;
    state.poisLoaded = true;
    if (badge) badge.textContent = `${state.pois.length.toLocaleString()} loaded`;
    updateRetailFilterPanel();
    buildSearchIndex();
    { const input = document.getElementById('searchInput'); if (input) renderSearchResults(input.value || ''); }
    if (state.selected) renderSelected(state.selected.properties); else renderHomeSummary();
  })();
  try {
    await state.poisLoadPromise;
  } finally {
    state.poisLoadPromise = null;
  }
  if (showLayer && !state.poiLayer) buildPOILayer();
  if (showLayer && state.poiLayer && !state.map.hasLayer(state.poiLayer)) state.poiLayer.addTo(state.map);
}

function buildPOILayer() {
  const wasVisible = state.poiLayer && state.map && state.map.hasLayer(state.poiLayer);
  if (state.poiLayer && state.map && state.map.hasLayer(state.poiLayer)) state.map.removeLayer(state.poiLayer);
  state.poiMarkerIndex = new Map();
  const searchActive = String(state.retailSearchQuery || '').trim().length > 0;
  state.poiLayer = searchActive
    ? L.layerGroup()
    : L.markerClusterGroup({
        chunkedLoading: true,
        chunkInterval: 120,
        chunkDelay: 30,
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
        disableClusteringAtZoom: 14,
        maxClusterRadius: 55
      });
  activeRetailPOIs().forEach(feature => {
    const coords = feature.geometry && feature.geometry.coordinates;
    if (!coords || coords.length < 2) return;
    const p = feature.properties;
    const marker = L.marker([coords[1], coords[0]], { icon: poiIcon(p.Category) });
    marker.feature = feature;
    marker._atlasDirectionsLabel = p.Name || p.Brand || 'Retail / Dining';
    marker.bindPopup(`<div class="poi-popup"><h3>${p.Name}</h3><p><b>Category:</b> ${p.Category}</p><p><b>Subcategory:</b> ${p.Subcategory}</p><p><b>Brand:</b> ${p.Brand || '—'}</p><p><b>Submarket:</b> ${p.SubmarketName || 'Outside submarket boundary'}</p><p><b>Source:</b> OpenStreetMap</p></div>`);
    enableMarkerHoverPopup(marker);
    marker.on('click', () => { if (!state.directions.active) selectPOI(feature); });
    state.poiMarkerIndex.set(p.OSMID, marker);
    state.poiLayer.addLayer(marker);
  });
  if (wasVisible) state.poiLayer.addTo(state.map);
}

function applyRetailFilters() {
  if (!state.poisLoaded) return;
  buildPOILayer();
  if (document.getElementById('toggleRetail').checked && !state.map.hasLayer(state.poiLayer)) state.poiLayer.addTo(state.map);
  const visibleCount = activeRetailPOIs().length;
  document.getElementById('retailCountBadge').textContent = `${visibleCount.toLocaleString()} shown`;
  updateRetailFilterPanel();
  if (state.submarketLayer) state.submarketLayer.setStyle(styleFeature);
  if (state.selected) renderSelected(state.selected.properties); else renderHomeSummary();
}

function updateRetailFilterPanel() {
  const panel = document.getElementById('retailFilterPanel');
  if (!panel) return;
  const visibleCount = state.poisLoaded ? activeRetailPOIs().length : 0;
  panel.classList.toggle('active', !!document.getElementById('toggleRetail')?.checked);
  const count = document.getElementById('retailFilterCount');
  const query = String(state.retailSearchQuery || '').trim();
  if (count) {
    if (!state.poisLoaded) count.textContent = 'Load Retail & Dining';
    else if (query) count.textContent = `${visibleCount.toLocaleString()} match${visibleCount === 1 ? '' : 'es'} shown`;
    else count.textContent = `${visibleCount.toLocaleString()} of ${state.pois.length.toLocaleString()} visible`;
  }
  const input = document.getElementById('retailSearchInput');
  const clearBtn = document.getElementById('retailSearchClear');
  if (input && input.value !== query) input.value = query;
  if (clearBtn) clearBtn.disabled = !query;
}

function selectPOI(poi) {
  if (state.poiLayer && !state.map.hasLayer(state.poiLayer)) state.poiLayer.addTo(state.map);
  document.getElementById('toggleRetail').checked = true;
  const target = state.poiMarkerIndex ? state.poiMarkerIndex.get(poi.properties.OSMID) : null;
  if (target) {
    state.map.setView(target.getLatLng(), Math.max(state.map.getZoom(), 14));
    if (state.poiLayer.zoomToShowLayer) {
      state.poiLayer.zoomToShowLayer(target, () => target.openPopup());
    } else {
      target.openPopup();
    }
  }
}


function healthcareIcon(type) {
  const t = String(type || '').toLowerCase();
  const cls = t.includes('hospital') ? 'health-hospital' : t.includes('urgent') ? 'health-urgent' : t.includes('pharmacy') ? 'health-pharmacy' : 'health-clinic';
  const label = t.includes('hospital') ? 'H' : t.includes('urgent') ? 'U' : t.includes('pharmacy') ? 'P' : 'C';
  return L.divIcon({ className: '', html: `<div class="health-marker ${cls}">${label}</div>`, iconSize: [20,20], iconAnchor: [10,10], popupAnchor: [0,-10] });
}

function emptyHealthcareSummary() {
  return { total: 0, hospitals: 0, urgent_care: 0, clinics: 0, pharmacies: 0, other: 0, density: 0, nearest_hospital_name: '', nearest_hospital_mi: null, facilities: [] };
}

function healthcareSummaryForSubmarket(submarketID, areaSqMi) {
  const byId = (state.healthcareSummary && state.healthcareSummary.submarkets) || {};
  const summary = byId[submarketID] || emptyHealthcareSummary();
  if (summary.density === undefined) summary.density = areaSqMi ? summary.total / Number(areaSqMi) : 0;
  return summary;
}

function healthcareSummaryForFeatures(features) {
  const ids = new Set(features.map(f => f.properties.SubmarketID));
  const area = features.reduce((sum, f) => sum + Number(f.properties.AreaSqMi || 0), 0);
  const out = emptyHealthcareSummary();
  const hospitalDistances = [];
  features.forEach(f => {
    const s = healthcareSummaryForSubmarket(f.properties.SubmarketID, f.properties.AreaSqMi);
    out.total += Number(s.total || 0);
    out.hospitals += Number(s.hospitals || 0);
    out.urgent_care += Number(s.urgent_care || 0);
    out.clinics += Number(s.clinics || 0);
    out.pharmacies += Number(s.pharmacies || 0);
    out.other += Number(s.other || 0);
    if (s.nearest_hospital_mi !== null && s.nearest_hospital_mi !== undefined) hospitalDistances.push({ name: s.nearest_hospital_name, mi: Number(s.nearest_hospital_mi) });
    if (Array.isArray(s.facilities)) out.facilities.push(...s.facilities);
  });
  out.density = area ? out.total / area : 0;
  hospitalDistances.sort((a,b) => a.mi - b.mi);
  if (hospitalDistances.length) {
    out.nearest_hospital_name = hospitalDistances[0].name;
    out.nearest_hospital_mi = hospitalDistances[0].mi;
  }
  return out;
}

function colorForHealthcareDensity(density) {
  if (density === null || density === undefined || Number.isNaN(Number(density)) || density <= 0) return '#e5e7eb';
  if (density >= 1.2) return '#7f1d1d';
  if (density >= 0.6) return '#dc2626';
  if (density >= 0.25) return '#f87171';
  return '#fecaca';
}

function healthcareDatasetBuilt() {
  return !!(state.healthcareSummary && state.healthcareSummary.metadata && state.healthcareSummary.metadata.status === 'built');
}

function renderHealthcareCard(summary) {
  if (!healthcareDatasetBuilt()) return `<div class="healthcare-card"><b>Healthcare Facilities</b><br>Healthcare data has not been built yet. Run the Healthcare builder action to generate the facility dataset.</div>`;
  summary = summary || emptyHealthcareSummary();
  const nearest = summary.nearest_hospital_name ? `${summary.nearest_hospital_name}${summary.nearest_hospital_mi !== null && summary.nearest_hospital_mi !== undefined ? ' • ' + Number(summary.nearest_hospital_mi).toFixed(1) + ' mi' : ''}` : 'N/A';
  const list = summary.facilities && summary.facilities.length ? `
    <details class="healthcare-used"${detailOpenAttr('Facilities in boundary')}>
      <summary>Facilities in boundary</summary>
      ${summary.facilities.slice(0, 30).map(f => `<div class="healthcare-used-row"><span>${f.name}</span><b>${f.type}</b></div>`).join('')}
      ${summary.facilities.length > 30 ? `<div class="healthcare-used-note">Showing first 30 of ${summary.facilities.length.toLocaleString()} facilities.</div>` : ''}
    </details>` : `<div class="healthcare-used-note">No healthcare facilities are physically located inside this boundary.</div>`;
  return `<div class="healthcare-card">
    <div class="healthcare-head"><b>Healthcare Facilities</b><span>${summary.total.toLocaleString()} facilities</span></div>
    <div class="healthcare-grid">
      <div><span>Hospitals</span><b>${summary.hospitals.toLocaleString()}</b></div>
      <div><span>Urgent Care</span><b>${summary.urgent_care.toLocaleString()}</b></div>
      <div><span>Clinics / Offices</span><b>${summary.clinics.toLocaleString()}</b></div>
      <div><span>Pharmacies</span><b>${summary.pharmacies.toLocaleString()}</b></div>
    </div>
    <div class="healthcare-nearest"><span>Nearest Hospital</span><b>${nearest}</b></div>
    ${list}
  </div>`;
}

async function loadHealthcare(showLayer = false) {
  if (!state.healthcareLoaded) {
    const badge = document.getElementById('healthcareCountBadge');
    if (badge) badge.textContent = 'Loading...';
    // Healthcare must always be a point layer. This validation prevents any
    // Quickview polygon FeatureCollection from being mistaken for healthcare
    // if a future Promise loader is edited out of positional alignment.
    const healthcareLooksValid = Array.isArray(state.healthcare)
      && state.healthcare.every(feature => feature?.geometry?.type === 'Point')
      && !!(state.healthcareSummary && state.healthcareSummary.submarkets);
    if (!healthcareLooksValid) {
      try {
        const [facilities, summary] = await Promise.all([
          fetch('data/healthcare_facilities.geojson').then(r => r.json()),
          fetch('data/submarket_healthcare_summary.json').then(r => r.json())
        ]);
        const features = facilities.features || [];
        if (!features.every(feature => feature?.geometry?.type === 'Point')) {
          throw new Error('Healthcare facility dataset contains non-point geometry.');
        }
        state.healthcare = features;
        state.healthcareSummary = summary;
      } catch (err) {
        console.warn('Healthcare files not available yet', err);
        state.healthcare = [];
        state.healthcareSummary = { metadata: { status: 'not_built' }, submarkets: {} };
      }
    }
    state.healthcareLayer = L.geoJSON({ type: 'FeatureCollection', features: state.healthcare }, {
      pointToLayer: (feature, latlng) => { const marker = L.marker(latlng, { icon: healthcareIcon(feature.properties.FacilityType) }); marker.feature = feature; marker._atlasDirectionsLabel = feature.properties?.Name || 'Healthcare Facility'; return marker; },
      onEachFeature: (feature, layer) => {
        const p = feature.properties || {};
        layer.bindPopup(`<div class="healthcare-popup"><h3>${p.Name || 'Healthcare Facility'}</h3><p><b>Type:</b> ${p.FacilityType || ''}</p><p><b>Address:</b> ${p.Address || '—'}</p><p><b>City:</b> ${p.City || ''} ${p.State || ''}</p><p><b>Submarket:</b> ${p.SubmarketName || 'Outside submarket boundary'}</p><p><b>Source:</b> ${p.Source || ''}</p></div>`);
        enableMarkerHoverPopup(layer);
        layer.on('click', () => { if (!state.directions.active) selectHealthcare(feature); });
      }
    });
    state.healthcareLoaded = true;
    if (badge) badge.textContent = state.healthcare.length ? `${state.healthcare.length.toLocaleString()} loaded` : 'No data';
    buildSearchIndex();
    { const input = document.getElementById('searchInput'); if (input) renderSearchResults(input.value || ''); }
    renderRelease(state.metadata);
  }
  if (showLayer && state.healthcareLayer && !state.map.hasLayer(state.healthcareLayer)) state.healthcareLayer.addTo(state.map);
  if (state.selected) renderSelected(state.selected.properties); else renderHomeSummary();
}

function selectHealthcare(facility) {
  if (state.healthcareLayer && !state.map.hasLayer(state.healthcareLayer)) state.healthcareLayer.addTo(state.map);
  const toggle = document.getElementById('toggleHealthcare');
  if (toggle) toggle.checked = true;
  let target = null;
  state.healthcareLayer.eachLayer(layer => {
    if (layer.feature && layer.feature.properties.HealthcareID === facility.properties.HealthcareID) target = layer;
  });
  if (target) target.openPopup();
}

function styleFeature(feature) {
  const p = feature.properties;
  const selected = state.selected && state.selected.properties.SubmarketID === p.SubmarketID;
  const isOutline = state.mapTheme === 'outline';
  let lineColor = p.HubColor || p.HubBaseColor || '#8ea0ad';
  if (state.mapTheme === 'schools') lineColor = colorForSchoolScore(scoreSummaryForSubmarket(p.DisplayName).overall);
  else if (state.mapTheme === 'retail') lineColor = colorForRetailDensity(retailSummaryForSubmarket(p.SubmarketID, p.AreaSqMi).density);
  else if (state.mapTheme === 'healthcare') lineColor = colorForHealthcareDensity(healthcareSummaryForSubmarket(p.SubmarketID, p.AreaSqMi).density);
  else if (state.mapTheme === 'builders') lineColor = colorForBuilderDensity(builderSummaryForSubmarket(p.SubmarketID, p.AreaSqMi).density);
  else if (state.mapTheme === 'lifestyle') lineColor = colorForLifestyleDensity(lifestyleSummaryForSubmarket(p.SubmarketID, p.AreaSqMi).density);
  else if (state.mapTheme === 'income') lineColor = colorForIncome((demoForSubmarket(p.DisplayName)?.current || {}).median_household_income);
  else if (state.mapTheme === 'popgrowth') lineColor = colorForPopGrowth((demoForSubmarket(p.DisplayName)?.current || {}).population_growth_prior_5yr_pct);
  else if (state.mapTheme === 'population') lineColor = colorForPopulation((demoForSubmarket(p.DisplayName)?.current || {}).population);
  return {
    color: isOutline ? lineColor : (selected ? '#061827' : lineColor),
    fillColor: lineColor,
    weight: isOutline ? 1.8 : (selected ? 3.5 : 1.4),
    fillOpacity: isOutline ? 0 : (selected ? 0.28 : 0.18),
    fill: !isOutline,
    opacity: 1
  };
}

let homeSizeReady = false;

function activeMapTheme() {
  // Home Viewer temporarily overrides the base theme, without resetting other layers.
  return homeSizeReady && document.getElementById('toggleHomeSize')?.checked ? 'home-size' : state.mapTheme;
}

function initializeOptionalHomeSize() {
  const toggle = document.getElementById('toggleHomeSize');
  if (!toggle) return;
  try {
    if (typeof window.scopeHomeSizeLegendHtml === 'function') {
      homeSizeReady = window.initializeScopeHomeSize?.(state.map) === true;
    }
  } catch (error) {
    console.warn('Home Viewer could not start; continuing without it.', error);
  }
  if (homeSizeReady) return;
  toggle.checked = false;
  toggle.disabled = true;
  toggle.title = 'Home Viewer could not load. Refresh to try again.';
  const option = document.querySelector('#mapThemeSelect option[value="home-size"]');
  if (option) option.disabled = true;
}

function isClearMapTheme(theme = activeMapTheme()) {
  return theme === 'clear' || theme === 'home-size';
}

function legendHtml() {
  if (activeMapTheme() === 'home-size') return window.scopeHomeSizeLegendHtml();
  if (state.mapTheme === 'outline') {
    return `<b>Outline View</b><div class="legend-subtitle">Submarket boundaries only</div>` + hubOrder.map(hub => {
      const count = state.features.filter(f => f.properties.Hub === hub).length;
      return `<div class="legend-row"><i class="legend-swatch" style="background:transparent;border:2px solid #000000;box-sizing:border-box"></i><span>${hub.replace(' Hub','')}</span><small>${count}</small></div>`;
    }).join('');
  }
  if (state.mapTheme === 'schools') {
    return `<b>School Rating</b><div class="legend-subtitle">GreatSchools Average</div>` + [
      ['#1f8f4d','A','9.0-10.0'], ['#74b816','B','8.0-8.9'], ['#f2c94c','C','7.0-7.9'], ['#f2994a','D','6.0-6.9'], ['#d64545','F','Below 6.0'], ['#d0d5dd','Not Rated','Excluded / no rating']
    ].map(r => `<div class="legend-row"><i class="legend-swatch" style="background:${r[0]}"></i><span>${r[1]}</span><small>${r[2]}</small></div>`).join('');
  }
  if (state.mapTheme === 'retail') {
    return `<b>Retail Density</b><div class="legend-subtitle">POIs per sq mi</div>` + [
      ['#0f766e','Very High','4.0+'], ['#14b8a6','High','2.0-3.9'], ['#5eead4','Moderate','1.0-1.9'], ['#ccfbf1','Low','0.1-0.9'], ['#e5e7eb','None','0']
    ].map(r => `<div class="legend-row"><i class="legend-swatch" style="background:${r[0]}"></i><span>${r[1]}</span><small>${r[2]}</small></div>`).join('');
  }
  if (state.mapTheme === 'lifestyle') {
    return `<b>Lifestyle & Amenities</b><div class="legend-subtitle">POIs per sq mi</div>` + [
      ['#7c3aed','Very High','3.0+'], ['#8b5cf6','High','1.5-2.9'], ['#a78bfa','Moderate','0.5-1.4'], ['#ddd6fe','Low','0.1-0.4'], ['#e5e7eb','None','0']
    ].map(r => `<div class="legend-row"><i class="legend-swatch" style="background:${r[0]}"></i><span>${r[1]}</span><small>${r[2]}</small></div>`).join('');
  }
  if (state.mapTheme === 'healthcare') {
    return `<b>Healthcare Access</b><div class="legend-subtitle">Facilities per sq mi</div>` + [
      ['#be123c','Very High','2.0+'], ['#ef4444','High','1.0-1.9'], ['#fca5a5','Moderate','0.5-0.9'], ['#fecaca','Low','0.1-0.4'], ['#e5e7eb','None','0']
    ].map(r => `<div class="legend-row"><i class="legend-swatch" style="background:${r[0]}"></i><span>${r[1]}</span><small>${r[2]}</small></div>`).join('');
  }
  if (state.mapTheme === 'builders') {
    return `<b>Builder Activity</b><div class="legend-subtitle">Starts per sq mi</div>` + [
      ['#6d28d9','Very High','5.0+'], ['#7c3aed','High','2.5-4.9'], ['#a855f7','Moderate','1.0-2.4'], ['#d8b4fe','Low','0.1-0.9'], ['#e5e7eb','None','0']
    ].map(r => `<div class="legend-row"><i class="legend-swatch" style="background:${r[0]}"></i><span>${r[1]}</span><small>${r[2]}</small></div>`).join('');
  }
  if (state.mapTheme === 'income') {
    return `<b>Median Income</b><div class="legend-subtitle">ACS 2020-2024 Current Estimate</div>` + [
      ['#7c3aed','Very High','$90k+'], ['#8b5cf6','High','$75k-$89k'], ['#a78bfa','Moderate','$60k-$74k'], ['#c4b5fd','Low','$45k-$59k'], ['#e5e7eb','Very Low','Under $45k']
    ].map(r => `<div class="legend-row"><i class="legend-swatch" style="background:${r[0]}"></i><span>${r[1]}</span><small>${r[2]}</small></div>`).join('');
  }
  if (state.mapTheme === 'population') {
    return `<b>Population</b><div class="legend-subtitle">ACS 2020-2024 Current Estimate</div>` + [
      ['#1e3a8a','100k+','Very High'], ['#2563eb','60k-99k','High'], ['#60a5fa','30k-59k','Moderate'], ['#bfdbfe','10k-29k','Low'], ['#dbeafe','<10k','Very Low'], ['#e5e7eb','N/A','No data']
    ].map(r => `<div class="legend-row"><i class="legend-swatch" style="background:${r[0]}"></i><span>${r[1]}</span><small>${r[2]}</small></div>`).join('');
  }
  return `<b>Hubs</b><div class="legend-subtitle">Count of Submarkets</div>` + hubOrder.map(hub => {
    const count = state.features.filter(f => f.properties.Hub === hub).length;
    return `<div class="legend-row"><i class="legend-swatch" style="background:${hubBaseColors[hub]}"></i><span>${hub.replace(' Hub','')}</span><small>${count}</small></div>`;
  }).join('');
}

function updateLegend() {
  if (!state.map || !state.legend) return;

  const theme = activeMapTheme();
  // Clear View intentionally has no legend. Remove the Leaflet control itself
  // so the previous theme's legend cannot remain visible with stale content.
  if (theme === 'clear') {
    if (state.legend._map === state.map) state.map.removeControl(state.legend);
    return;
  }

  // Re-add the legend when switching from Clear View to any themed view.
  if (state.legend._map !== state.map) state.legend.addTo(state.map);
  const el = state.legend.getContainer();
  if (el) {
    el.classList.toggle('home-viewer-legend', theme === 'home-size');
    el.innerHTML = legendHtml();
  }
}

function setMapTheme(theme, options = {}) {
  state.mapTheme = theme;
  if (!options.preserveReturn && !overlayThemes.has(theme)) state.returnTheme = theme;
  applyMapTheme();
}

function applyMapTheme() {
  const theme = activeMapTheme();
  document.getElementById('mapThemeSelect').value = theme;
  const submarketToggle = document.getElementById('toggleSubmarkets');
  if (state.submarketLayer) {
    if (isClearMapTheme(theme)) {
      if (state.map.hasLayer(state.submarketLayer)) state.map.removeLayer(state.submarketLayer);
    } else {
      state.submarketLayer.setStyle(styleFeature);
      if ((!submarketToggle || submarketToggle.checked) && !state.map.hasLayer(state.submarketLayer)) state.submarketLayer.addTo(state.map);
    }
  }
  if (state.submarketNumberLayer) {
    if (theme === 'hub') {
      if (!state.map.hasLayer(state.submarketNumberLayer)) state.submarketNumberLayer.addTo(state.map);
    } else if (state.map.hasLayer(state.submarketNumberLayer)) {
      state.map.removeLayer(state.submarketNumberLayer);
    }
  }
  updateLegend();
  if (state.selected) renderSelected(state.selected.properties); else renderHomeSummary();
}


function createArcGisExportGridLayer(serviceUrl, options = {}) {
  const ExportGridLayer = L.GridLayer.extend({
    createTile(coords, done) {
      const tile = document.createElement('img');
      tile.alt = '';
      tile.setAttribute('role', 'presentation');
      tile.crossOrigin = 'anonymous';
      const tileSize = this.getTileSize();
      const nwPoint = coords.scaleBy(tileSize);
      const sePoint = nwPoint.add(tileSize);
      const nwLatLng = this._map.unproject(nwPoint, coords.z);
      const seLatLng = this._map.unproject(sePoint, coords.z);
      const nw = L.CRS.EPSG3857.project(nwLatLng);
      const se = L.CRS.EPSG3857.project(seLatLng);
      const params = new URLSearchParams({
        bbox: `${nw.x},${se.y},${se.x},${nw.y}`,
        bboxSR: '3857',
        imageSR: '3857',
        size: `${tileSize.x},${tileSize.y}`,
        format: 'png32',
        transparent: 'true',
        dpi: '96',
        f: 'image'
      });
      if (options.layers) params.set('layers', options.layers);
      tile.onload = () => done(null, tile);
      tile.onerror = () => done(null, tile);
      tile.src = `${serviceUrl.replace(/\/$/, '')}/export?${params.toString()}`;
      return tile;
    }
  });
  return new ExportGridLayer({
    pane: options.pane || 'tilePane',
    minZoom: options.minZoom ?? 0,
    maxZoom: options.maxZoom ?? 20,
    opacity: options.opacity ?? 1,
    updateWhenIdle: true,
    updateWhenZooming: false,
    keepBuffer: 1,
    attribution: options.attribution || ''
  });
}

function updateReferenceOverlayToggleStyle(id, active) {
  const input = document.getElementById(id);
  const label = input?.closest('.map-overlay-toggle');
  if (label) label.classList.toggle('is-active', !!active);
}

const REFERENCE_OVERLAY_TOGGLES = {
  floodZones: 'toggleFloodZones',
  contours: 'toggleContours',
  majorRoads: 'toggleMajorRoads'
};

function setReferenceOverlay(name, enabled) {
  const layer = state.referenceOverlays[name];
  if (!layer || !state.map) return;
  if (enabled) {
    if (!state.map.hasLayer(layer)) layer.addTo(state.map);
    layer.bringToFront?.();
  } else if (state.map.hasLayer(layer)) {
    state.map.removeLayer(layer);
  }
  updateReferenceOverlayToggleStyle(REFERENCE_OVERLAY_TOGGLES[name], enabled);
}

const SATELLITE_CITY_VECTOR_URL = 'https://basemaps.arcgis.com/arcgis/rest/services/World_Basemap_v2/VectorTileServer';
const SATELLITE_CITY_ATTRIBUTION = 'City labels: Esri, TomTom, Garmin, FAO, NOAA, USGS, &copy; OpenStreetMap contributors, and the GIS User Community';
const satelliteCityTileCache = new Map();
let satelliteCityRequest = 0;

function loadSatelliteCityTile(z, x, y) {
  const key = `${z}/${y}/${x}`;
  if (satelliteCityTileCache.has(key)) return satelliteCityTileCache.get(key);
  const pending = (async () => {
    const { VectorTile, PbfReader } = window.AtlasAddressTiles || {};
    if (!VectorTile || !PbfReader) throw new Error('City tile decoder is unavailable');
    const response = await fetch(`${SATELLITE_CITY_VECTOR_URL}/tile/${key}.pbf`);
    if (response.status === 404 || response.status === 204) return [];
    if (!response.ok) throw new Error(`City tile returned HTTP ${response.status}`);
    const tile = new VectorTile(new PbfReader(await response.arrayBuffer()));
    const places = [];
    const sources = [z < 10 ? 'City small scale' : 'City large scale'];
    if (z >= 10) sources.push('Military/label');
    if (z >= 11) sources.push('Neighborhood');
    for (const source of sources) {
      const layer = tile.layers[source];
      if (!layer) continue;
      for (let i = 0; i < layer.length; i++) {
        const feature = layer.feature(i);
        if (feature.type !== 1) continue;
        const { properties } = feature;
        const name = String(properties._name_global || properties._name || '').trim();
        if (!name) continue;
        // Esri includes a buffer around each tile. Draw each point only in
        // its owning tile so labels aren't repeated across tile seams.
        const point = feature.loadGeometry()[0]?.[0];
        if (!point || point.x < 0 || point.y < 0 || point.x >= layer.extent || point.y >= layer.extent) continue;
        const geometry = feature.toGeoJSON(x, y, z).geometry;
        if (geometry.type !== 'Point') continue;
        const [lon, lat] = geometry.coordinates;
        const city = source.startsWith('City ');
        const major = city && Number(properties._label_class) <= 2;
        places.push({ name, lat, lon, city, major });
      }
    }
    return places;
  })();
  satelliteCityTileCache.set(key, pending);
  pending.catch(() => {
    if (satelliteCityTileCache.get(key) === pending) satelliteCityTileCache.delete(key);
  });
  if (satelliteCityTileCache.size > 180) satelliteCityTileCache.delete(satelliteCityTileCache.keys().next().value);
  return pending;
}

function areCityLabelsEnabled() {
  return !!document.getElementById('toggleCityNames')?.checked;
}

async function refreshCityLabels() {
  const request = ++satelliteCityRequest;
  if (!areCityLabelsEnabled()) return;
  const { map, referenceOverlays } = state;
  if (!map || !Number.isFinite(map.getZoom())) return;
  const styled = referenceOverlays.styledCityNames;
  const fallback = referenceOverlays.cityNames;
  const bounds = map.getBounds();
  // The vector service uses 512-pixel tiles; Leaflet's zooms use 256 pixels.
  // Keep locality labels available at street zooms by reusing the z12 data.
  const z = Math.max(0, Math.min(12, Math.floor(map.getZoom()) - 1));
  const count = 2 ** z;
  const tileX = lon => Math.floor((lon + 180) / 360 * count);
  const minY = addressTileY(bounds.getNorth(), z);
  const maxY = addressTileY(bounds.getSouth(), z);
  const requests = [];
  for (let x = tileX(bounds.getWest()); x <= tileX(bounds.getEast()); x++) {
    const wrappedX = ((x % count) + count) % count;
    for (let y = minY; y <= maxY; y++) {
      requests.push(loadSatelliteCityTile(z, wrappedX, y).then(places => ({ places, shift: 360 * (x - wrappedX) / count })));
    }
  }
  try {
    const tiles = await Promise.all(requests);
    if (request !== satelliteCityRequest || !areCityLabelsEnabled()) return;
    styled.clearLayers();
    for (const { places, shift } of tiles) {
      for (const place of places) {
        const position = [place.lat, place.lon + shift];
        if (!bounds.contains(position)) continue;
        const className = place.major ? ' scope-satellite-city-major' : place.city ? '' : ' scope-satellite-city-local';
        const icon = L.divIcon({
          className: 'scope-satellite-city-anchor',
          iconSize: [0, 0],
          iconAnchor: [0, 0],
          html: `<span class="scope-satellite-city-label${className}">${escapeHtml(place.name)}</span>`
        });
        L.marker(position, { pane: 'satelliteCityNamesPane', interactive: false, keyboard: false, icon }).addTo(styled);
      }
    }
    if (!map.hasLayer(styled)) styled.addTo(map);
    if (map.hasLayer(fallback)) map.removeLayer(fallback);
  } catch (error) {
    if (request !== satelliteCityRequest || !areCityLabelsEnabled()) return;
    map.removeLayer(styled);
    if (!map.hasLayer(fallback)) fallback.addTo(map);
    console.warn('Using standard city labels:', error);
  }
}

function syncCityLabels() {
  if (!state.map) return;
  const citiesEnabled = areCityLabelsEnabled();
  const { cityNames, styledCityNames } = state.referenceOverlays;
  if (!citiesEnabled) {
    state.map.removeLayer(cityNames);
    state.map.removeLayer(styledCityNames);
    styledCityNames.clearLayers();
  }
  refreshCityLabels();
  updateReferenceOverlayToggleStyle('toggleCityNames', citiesEnabled);
}

function bindReferenceOverlayToggles() {
  for (const [name, id] of Object.entries(REFERENCE_OVERLAY_TOGGLES)) {
    const input = document.getElementById(id);
    if (!input) continue;
    const sync = () => setReferenceOverlay(name, input.checked);
    input.addEventListener('change', sync);
    sync();
  }
  document.getElementById('toggleCityNames')?.addEventListener('change', syncCityLabels);
  syncCityLabels();
}

function initMap() {
  state.map = L.map('map', { zoomControl: false, preferCanvas: true });
  L.control.zoom({ position: 'bottomright' }).addTo(state.map);

  state.basemaps.light = L.tileLayer(`https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(CARTO_BASEMAP_API_KEY)}`, {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(state.map);
  state.basemaps.streets = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors', maxNativeZoom: 19, maxZoom: 20
  });
  state.basemaps.topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenTopoMap contributors', maxNativeZoom: 17, maxZoom: 20
  });
  state.basemaps.satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
    maxNativeZoom: 19,
    maxZoom: 20
  });

  // Reference GIS overlays live above basemap tiles but beneath Atlas vectors/markers.
  state.map.createPane('floodReferencePane');
  state.map.getPane('floodReferencePane').style.zIndex = 260;
  state.map.getPane('floodReferencePane').style.pointerEvents = 'none';
  state.map.createPane('contourReferencePane');
  state.map.getPane('contourReferencePane').style.zIndex = 270;
  state.map.getPane('contourReferencePane').style.pointerEvents = 'none';
  state.map.createPane('satelliteRoadsPane');
  state.map.getPane('satelliteRoadsPane').style.zIndex = 280;
  state.map.getPane('satelliteRoadsPane').style.pointerEvents = 'none';
  state.map.createPane('satelliteCityNamesPane');
  state.map.getPane('satelliteCityNamesPane').style.zIndex = 285;
  state.map.getPane('satelliteCityNamesPane').style.pointerEvents = 'none';
  state.map.createPane('addressLabelPane');
  state.map.getPane('addressLabelPane').style.zIndex = 590;
  state.map.getPane('addressLabelPane').style.pointerEvents = 'auto';
  state.map.createPane('parcelOverviewPane');
  state.map.getPane('parcelOverviewPane').style.zIndex = 425;
  state.map.getPane('parcelOverviewPane').style.pointerEvents = 'none';
  state.map.createPane('parcelPane');
  state.map.getPane('parcelPane').style.zIndex = 430;
  state.map.getPane('parcelPane').style.pointerEvents = 'auto';
  state.map.createPane('parcelDimensionPane');
  state.map.getPane('parcelDimensionPane').style.zIndex = 440;
  state.map.getPane('parcelDimensionPane').style.pointerEvents = 'none';

  state.referenceOverlays.floodZones = createArcGisExportGridLayer(
    'https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer',
    {
      layers: 'show:28',
      pane: 'floodReferencePane',
      minZoom: 9,
      maxZoom: 20,
      opacity: 0.58,
      attribution: 'Flood hazard data: FEMA NFHL'
    }
  );
  state.referenceOverlays.contours = createArcGisExportGridLayer(
    'https://carto.nationalmap.gov/arcgis/rest/services/contours/MapServer',
    {
      pane: 'contourReferencePane',
      minZoom: 7,
      maxZoom: 20,
      opacity: 0.72,
      attribution: 'Elevation contours: USGS The National Map / 3DEP'
    }
  );

  state.referenceOverlays.majorRoads = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
    {
      pane: 'satelliteRoadsPane',
      minZoom: 3,
      maxZoom: 20,
      maxNativeZoom: 19,
      attribution: 'Roads &copy; Esri, HERE, Garmin, USGS, EPA, NPS'
    }
  );
  state.referenceOverlays.cityNames = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    {
      pane: 'satelliteCityNamesPane',
      minZoom: 3,
      maxZoom: 20,
      maxNativeZoom: 19,
      attribution: 'Cities and places &copy; Esri, HERE, Garmin, USGS, NGA, EPA, USDA, NPS'
    }
  );
  state.referenceOverlays.styledCityNames = L.layerGroup();
  state.referenceOverlays.styledCityNames.getAttribution = () => SATELLITE_CITY_ATTRIBUTION;
  state.map.on('moveend', refreshCityLabels);

  L.control.scale({ imperial: true, metric: true }).addTo(state.map);
  const legend = L.control({ position: 'bottomright' });
  legend.onAdd = () => {
    const d = L.DomUtil.create('div', 'legend compact');
    d.innerHTML = legendHtml();
    return d;
  };
  state.legend = legend;
}

async function loadData() {
  const [geojson, meta, demographics, demographicsBlockGroups, quickviewLegacy, centralQuickviewBlocks, centralBaldwinQuickviewBlocks, westQuickviewBlocks, southQuickviewBlocks, northBaldwinQuickviewBlocks, southBaldwinQuickviewBlocks, pensacolaQuickviewBlocks, cantonmentQuickviewBlocks, paceQuickviewBlocks, miltonQuickviewBlocks, pensacolaBeachesQuickviewBlocks, fortWaltonQuickviewBlocks, crestviewQuickviewBlocks, laurelHillQuickviewBlocks, waltonBayBeachesQuickviewBlocks, freeportQuickviewBlocks, defuniakSpringsQuickviewBlocks, panamaCityQuickviewBlocks, bayCountySubmarket2QuickviewBlocks, mariannaQuickviewBlocks, healthcareFacilities, healthcareSummary] = await Promise.all([
    fetch('data/submarkets.geojson').then(r => r.json()),
    fetch('data/metadata.json').then(r => r.json()),
    fetch('data/submarket_demographics_combined.json').then(r => r.json()),
    fetch('data/demographics_block_groups.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/central_mobile_quickview.json').then(r => r.json()).catch(() => null),
    fetch('data/market_quickview/central_mobile_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/central_baldwin_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/west_baldwin_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/south_mobile_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/north_baldwin_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/south_baldwin_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/pensacola_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/cantonment_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/pace_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/milton_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/pensacola_beaches_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/fort_walton_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/crestview_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/laurel_hill_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/walton_bay_beaches_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/freeport_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/defuniak_springs_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/panama_city_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/bay_county_submarket_2_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/market_quickview/marianna_quickview_blocks.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/healthcare_facilities.geojson').then(r => r.json()).catch(() => ({ type: 'FeatureCollection', features: [] })),
    fetch('data/submarket_healthcare_summary.json').then(r => r.json()).catch(() => ({ metadata: { status: 'not_built' }, submarkets: {} }))
  ]);

  state.features = geojson.features;
  state.metadata = meta;
  state.demographics = demographics;
  state.demographicsLoaded = true;
  state.demographicsBlockGroups = demographicsBlockGroups.features || [];
  state.demographicsBlockGroupsLoaded = state.demographicsBlockGroups.length > 0;
  state.marketQuickview = state.marketQuickview || { active: false, loaded: false, data: null, submarket: MARKET_QUICKVIEW_DEFAULT_SUBMARKET, radiusMiles: null, awaitingPoint: false, busy: false };
  state.marketQuickview.data = quickviewLegacy;
  const quickviewCombinedFeatures = [
    ...(centralQuickviewBlocks?.features || []),
    ...(centralBaldwinQuickviewBlocks?.features || []),
    ...(westQuickviewBlocks?.features || []),
    ...(southQuickviewBlocks?.features || []),
    ...(northBaldwinQuickviewBlocks?.features || []),
    ...(southBaldwinQuickviewBlocks?.features || []),
    ...(pensacolaQuickviewBlocks?.features || []),
    ...(cantonmentQuickviewBlocks?.features || []),
    ...(paceQuickviewBlocks?.features || []),
    ...(miltonQuickviewBlocks?.features || []),
    ...(pensacolaBeachesQuickviewBlocks?.features || []),
    ...(fortWaltonQuickviewBlocks?.features || []),
    ...(crestviewQuickviewBlocks?.features || []),
    ...(laurelHillQuickviewBlocks?.features || []),
    ...(waltonBayBeachesQuickviewBlocks?.features || []),
    ...(freeportQuickviewBlocks?.features || []),
    ...(defuniakSpringsQuickviewBlocks?.features || []),
    ...(panamaCityQuickviewBlocks?.features || []),
    ...(bayCountySubmarket2QuickviewBlocks?.features || []),
    ...(mariannaQuickviewBlocks?.features || [])
  ];
  state.marketQuickview.loaded = quickviewCombinedFeatures.length > 0;
  state.quickviewBlocks = quickviewCombinedFeatures;
  state.quickviewBlocksLoaded = state.quickviewBlocks.length > 0;
  if (quickviewLegacy?.metadata?.submarket) state.marketQuickview.submarket = quickviewLegacy.metadata.submarket;
  state.healthcare = healthcareFacilities.features || [];
  state.healthcareSummary = healthcareSummary;
  // healthcareLoaded tracks whether the Leaflet marker layer has been constructed.
  // healthcareDatasetBuilt() tracks whether the static data files have real records.
  state.healthcareLoaded = false;
  buildSearchIndex();
  renderRelease(meta);
  renderHubList(meta);
  renderSearchResults('');
  renderHomeSummary();

  const submarketNumberMarkers = [];
  state.submarketLayer = L.geoJSON(geojson, {
    style: styleFeature,
    onEachFeature: (feature, layer) => {
      layer.on({
        mouseover: () => layer.setStyle({ weight: 2.8, fillOpacity: 0.24 }),
        mouseout: () => state.submarketLayer.resetStyle(layer),
        click: (e) => { if (state.directions.active) { L.DomEvent.stopPropagation(e); handleDirectionsMapClick(e.latlng || layer.getCenter?.() || null); return; } if (state.newDealsAddMode) { if (e && e.originalEvent) L.DomEvent.stop(e.originalEvent); handleNewDealMapClick(e.latlng || layer.getCenter?.() || null); return; } if (marketSnapshotModeActive()) { if (e && e.originalEvent) L.DomEvent.stop(e.originalEvent); handleMarketSnapshotPoint(e.latlng || layer.getCenter?.() || null); return; } selectFeature(feature, layer, false); },
        dblclick: (e) => { if (state.directions.active) { L.DomEvent.stopPropagation(e); return; } if (state.newDealsAddMode) { if (e && e.originalEvent) L.DomEvent.stop(e.originalEvent); return; } if (marketSnapshotModeActive()) { if (e && e.originalEvent) L.DomEvent.stop(e.originalEvent); return; } selectFeature(feature, layer, true); }
      });
      const p = feature.properties;
      layer.bindTooltip(`${p.DisplayName}`, { sticky: true, className: 'submarket-label' });

      const submarketNumber = submarketNumberForFeature(feature);
      if (submarketNumber !== null && submarketNumber !== undefined) {
        const anchor = submarketNumberAnchorForFeature(feature, layer);
        if (!anchor) return;
        submarketNumberMarkers.push(L.marker(anchor, {
          interactive: false,
          keyboard: false,
          zIndexOffset: 900,
          icon: L.divIcon({
            className: 'submarket-number-icon',
            html: `<div class="submarket-number-label">${submarketNumber}</div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15]
          })
        }));
      }
    }
  });
  if (!isClearMapTheme() && document.getElementById('toggleSubmarkets').checked) state.submarketLayer.addTo(state.map);
  state.submarketNumberLayer = L.layerGroup(submarketNumberMarkers);
  if (activeMapTheme() === 'hub') state.submarketNumberLayer.addTo(state.map);

  state.map.fitBounds(state.submarketLayer.getBounds(), { padding: [24, 24] });
  updateLegend();
  state.newDeals = readLocalNewDeals();
  rebuildNewDealsLayer();
  await initializeFirebaseNewDeals();
  state.map.on('click', e => {
    if (state.directions && state.directions.active) { handleDirectionsMapClick(e.latlng); return; }
    clearNewDealPlaceResultMarker();
    if (state.newDealsAddMode) { handleNewDealMapClick(e.latlng); return; }
    if (marketSnapshotModeActive() && state.marketSnapshot.radiusMiles) { handleMarketSnapshotPoint(e.latlng); return; }
    if (marketQuickviewModeActive() && state.marketQuickview.radiusMiles) { handleMarketQuickviewPoint(e.latlng); return; }
    if (canSelectOverviewParcel()) handleParcelOverviewClick(e.latlng);
  });
  const directionsButton = document.getElementById('directionsToggle');
  if (directionsButton) directionsButton.disabled = false;
}

function renderRelease(meta) {
  document.getElementById('releasePanel').innerHTML = `
    Version: <b>${meta.version}</b><br>
    Submarkets loaded: <b>${meta.uniqueSubmarketsLoaded}</b><br>
    Health score: <b>${meta.healthScore}/100</b><br>
    Schools: <b>${state.schoolsLoaded ? state.schools.length + ' loaded' : 'Layer ready'}</b><br>
    Demographics: <b>${state.demographicsLoaded ? 'ACS 2020-2024 loaded' : 'Pending'}</b><br>
    Quickview: <b>${state.marketQuickview?.loaded ? 'Block demographics loaded' : 'Pending'}</b><br>
    Healthcare: <b>${healthcareDatasetBuilt() ? state.healthcare.length + ' loaded' : 'Builder ready'}</b><br>
    Lifestyle: <b>${state.lifestyleLoaded ? state.lifestyle.length + ' loaded' : 'Layer ready'}</b><br>
    Updated: <b>${meta.releaseDate}</b>
  `;
  document.getElementById('statusText').textContent = `${meta.uniqueSubmarketsLoaded} submarkets • School, demographics, healthcare, builder, retail, lifestyle, and quickview framework ready`;
}

function renderHubList(meta) {
  const box = document.getElementById('hubList');
  if (!box) return;
  const hubCounts = hubOrder.map(hub => ({
    name: hub,
    color: hubBaseColors[hub],
    count: state.features.filter(f => f.properties.Hub === hub).length
  }));
  box.innerHTML = hubCounts.map(h => `
    <button class="hub-item" data-hub="${h.name}">
      <i class="hub-swatch" style="background:${h.color}"></i>
      <b>${h.name}</b>
      <span>${h.count}</span>
    </button>
  `).join('');
  box.querySelectorAll('.hub-item').forEach(btn => {
    btn.addEventListener('click', () => zoomToHub(btn.dataset.hub));
  });
}

function zoomToHub(hub) {
  const layers = [];
  state.submarketLayer.eachLayer(layer => {
    if (layer.feature.properties.Hub === hub) layers.push(layer);
  });
  if (!layers.length) return;
  let bounds = layers[0].getBounds();
  layers.slice(1).forEach(layer => bounds.extend(layer.getBounds()));
  state.map.fitBounds(bounds, { padding: [40, 40] });
  renderHubSummary(hub);
}

function schoolCountsFor(features) {
  const ids = new Set(features.map(f => f.properties.SubmarketID));
  const schools = state.schools.filter(s => ids.has(s.properties.SubmarketID));
  return summarizeSchools(schools);
}

function summarizeSchools(schools) {
  const out = { total: schools.length, Elementary: 0, Middle: 0, High: 0, Other: 0 };
  schools.forEach(s => out[s.properties.SchoolType] = (out[s.properties.SchoolType] || 0) + 1);
  return out;
}

function renderSchoolCountCard(counts, scoreSummary = null) {
  if (!scoreSummary) {
    if (!state.schoolsLoaded) return `<div class="school-count-card"><b>Schools</b><br>School data is loading in the background. Map pins remain off until the Schools layer is turned on.</div>`;
    return `<div class="school-count-card"><b>Public Schools</b><br>${counts.total} total • ${counts.Elementary} elem • ${counts.Middle} middle • ${counts.High} high</div>`;
  }
  const usedList = scoreSummary.rows && scoreSummary.rows.length ? `
    <details class="school-used"${detailOpenAttr('Schools used in calculation')}>
      <summary>Schools used in calculation</summary>
      ${scoreSummary.rows.slice().sort((a,b)=>a.SchoolName.localeCompare(b.SchoolName)).map(r => `<div class="school-used-row"><span>${r.SchoolName}</span><b>${r.Rating}/10</b></div>`).join('')}
    </details>` : `
    <div class="school-used-note">No rated schools are physically located inside this boundary. Unrated schools are ignored.</div>`;
  return `<div class="school-score-card">
    <div class="score-head"><b>School Rating</b><span class="score-grade grade-${gradeForScore(scoreSummary.overall)}">${gradeForScore(scoreSummary.overall)}</span></div>
    <div class="overall-score"><span>${fmtScore(scoreSummary.overall)}</span><small>/10 Overall • ${scoreSummary.count} rated schools</small></div>
    <div class="score-breakdown">
      <div><span>Elementary</span><b>${fmtScore(scoreSummary.elementary)}</b><small>${scoreSummary.elementaryCount}</small></div>
      <div><span>Middle</span><b>${fmtScore(scoreSummary.middle)}</b><small>${scoreSummary.middleCount}</small></div>
      <div><span>High</span><b>${fmtScore(scoreSummary.high)}</b><small>${scoreSummary.highCount}</small></div>
    </div>
    ${usedList}
  </div>`;
}

function renderHubSummary(hub) {
  const items = state.features.filter(f => f.properties.Hub === hub);
  const acres = items.reduce((sum, f) => sum + Number(f.properties.Acres || 0), 0);
  const sqmi = items.reduce((sum, f) => sum + Number(f.properties.AreaSqMi || 0), 0);
  const counts = schoolCountsFor(items);
  const scoreSummary = scoreSummaryForFeatures(items);
  const retail = retailSummaryForFeatures(items);
  const healthcare = healthcareSummaryForFeatures(items);
  const demo = aggregateDemographics(items);
  document.getElementById('selectedPanel').classList.remove('empty');
  document.getElementById('selectedPanel').innerHTML = `
    <h3 class="selected-title">${hub}</h3>
    <p class="selected-meta">${items.length} submarkets</p>
    <div class="metric-grid">
      <div class="metric"><div class="label">Area</div><div class="value">${fmt(Math.round(sqmi), ' sq mi')}</div></div>
      <div class="metric"><div class="label">Acres</div><div class="value">${fmt(Math.round(acres))}</div></div>
      <div class="metric"><div class="label">School Rating</div><div class="value">${fmtScore(scoreSummary.overall)}</div></div>
      <div class="metric"><div class="label">Median Income</div><div class="value">${fmtMoney(demo?.current?.median_household_income)}</div></div>
    </div>
    ${renderDemographicsCard(demo)}
    ${renderSchoolCountCard(counts, scoreSummary)}
    ${renderHealthcareCard(healthcare)}
    ${renderRetailCard(retail)}
    ${renderLifestyleCard(lifestyleSummaryForFeatures(items))}
    ${renderBuilderCard(builderSummaryForFeatures(items))}
    <div class="focus-list">
      ${items.map(f => `<div class="focus-row"><span>${f.properties.DisplayName}</span><b>${f.properties.SubmarketID}</b></div>`).join('')}
    </div>
  `;
  updateBuilderFilterPanel();
}

function renderHomeSummary() {
  const total = state.features.length;
  const counts = schoolCountsFor(state.features);
  const scoreSummary = scoreSummaryForFeatures(state.features);
  const retail = retailSummaryForFeatures(state.features);
  const healthcare = healthcareSummaryForFeatures(state.features);
  const builder = builderSummaryForFeatures(state.features);
  const demo = aggregateDemographics(state.features);
  document.getElementById('selectedPanel').classList.remove('empty');
  document.getElementById('selectedPanel').innerHTML = `
    <h3 class="selected-title">Gulf Coast Snapshot</h3>
    <p class="selected-meta">Market intelligence foundation</p>
    <div class="metric-grid">
      <div class="metric"><div class="label">Submarkets</div><div class="value">${total}</div></div>
      <div class="metric"><div class="label">Hubs</div><div class="value">${hubOrder.filter(h => h !== 'Growth Markets').length}</div></div>
      <div class="metric"><div class="label">School Rating</div><div class="value">${fmtScore(scoreSummary.overall)}</div></div>
      <div class="metric"><div class="label">Population</div><div class="value">${fmt(demo?.current?.population)}</div></div>
    </div>
    ${renderDemographicsCard(demo)}
    ${renderSchoolCountCard(counts, scoreSummary)}
    ${renderHealthcareCard(healthcare)}
    ${renderRetailCard(retail)}
    ${renderLifestyleCard(lifestyleSummaryForFeatures(state.features))}
    ${renderBuilderCard(builder)}
    <div class="focus-list">
      <div class="focus-row"><span>Boundaries</span><b>Verified</b></div>
      <div class="focus-row"><span>Hub color model</span><b>Active</b></div>
      <div class="focus-row"><span>School layer</span><b>${state.schoolsLoaded ? 'Loaded' : 'Ready'}</b></div>
      <div class="focus-row"><span>Lifestyle & Amenities</span><b>${state.lifestyleLoaded ? 'Loaded' : 'Ready'}</b></div>
    </div>
  `;
  updateBuilderFilterPanel();
}

function buildSearchIndex() {
  const submarkets = state.features.map(feature => {
    const p = feature.properties;
    return {
      type: 'Submarket',
      icon: 'SM',
      id: p.SubmarketID,
      title: p.DisplayName,
      subtitle: `${p.Hub} • ${p.SubmarketID}`,
      keywords: `${p.SubmarketID} ${p.DisplayName} ${p.Hub} ${p.SourceNames || ''}`.toLowerCase(),
      feature
    };
  });
  const schools = state.schools.map(school => {
    const p = school.properties;
    return {
      type: 'School',
      icon: p.SchoolType === 'Elementary' ? 'E' : p.SchoolType === 'Middle' ? 'M' : p.SchoolType === 'High' ? 'H' : 'S',
      id: p.NCESSCH || p.NAME,
      title: p.NAME,
      subtitle: `${p.SchoolType} • ${p.CITY || ''}, ${p.STATE || ''}${p.SubmarketName ? ' • ' + p.SubmarketName : ''}`,
      keywords: `${p.NAME} ${p.CITY} ${p.STATE} ${p.NMCNTY} ${p.SchoolType} ${p.SubmarketID} ${p.SubmarketName}`.toLowerCase(),
      school
    };
  });
  const healthcare = state.healthcare.map(facility => {
    const p = facility.properties || {};
    return {
      type: 'Healthcare',
      icon: (p.FacilityType || '').includes('Hospital') ? 'H' : ((p.FacilityType || '').includes('Urgent') ? 'U' : 'C'),
      id: p.HealthcareID,
      title: p.Name || 'Healthcare Facility',
      subtitle: `${p.FacilityType || 'Healthcare'} • ${p.SubmarketName || ''}`,
      keywords: `${p.Name || ''} ${p.FacilityType || ''} ${p.Address || ''} ${p.City || ''} ${p.SubmarketName || ''}`.toLowerCase(),
      facility
    };
  });

  const builders = state.builders.map(builder => {
    const p = builder.properties || {};
    return {
      type: 'Builder',
      icon: p.ProductStyle === 'Townhomes' ? 'TH' : 'BD',
      id: p.BuilderSubdivisionID,
      title: p.Subdivision || 'Builder Community',
      subtitle: `${p.Builder || 'Builder'} • ${p.SubmarketName || ''}`,
      keywords: `${p.Subdivision || ''} ${p.Builder || ''} ${p.City || ''} ${p.County || ''} ${p.Status || ''} ${p.ProductStyle || ''} ${p.SubmarketName || ''}`.toLowerCase(),
      builder
    };
  });
  const pois = state.pois.map(poi => {
    const p = poi.properties;
    return {
      type: 'POI',
      icon: p.Category === 'Restaurant' ? 'D' : p.Category === 'Grocery' ? 'G' : 'R',
      id: p.OSMID,
      title: p.Name,
      subtitle: `${p.Category} • ${p.SubmarketName || ''}`,
      keywords: `${p.Name} ${p.Brand} ${p.Category} ${p.Subcategory} ${p.City} ${p.SubmarketName}`.toLowerCase(),
      poi
    };
  });
  const lifestyle = state.lifestyle.map(item => {
    const p = item.properties || {};
    return {
      type: 'Lifestyle',
      icon: p.LifestyleCategory === 'Golf' ? 'G' : p.LifestyleCategory === 'Tennis' ? 'T' : p.LifestyleCategory === 'Pickleball' ? 'P' : p.LifestyleCategory === 'Fitness' ? 'F' : p.LifestyleCategory === 'Center' ? 'C' : 'O',
      id: p.OSMID,
      title: p.Name || lifestyleCategoryLabel(p.LifestyleCategory),
      subtitle: `${lifestyleCategoryLabel(p.LifestyleCategory)} • ${p.SubmarketName || ''}`,
      keywords: `${p.Name || ''} ${p.Brand || ''} ${p.LifestyleCategory || ''} ${p.Subcategory || ''} ${p.City || ''} ${p.SubmarketName || ''}`.toLowerCase(),
      lifestyle: item
    };
  });
  state.searchIndex = submarkets.concat(schools).concat(healthcare).concat(builders).concat(pois).concat(lifestyle);
}

function selectFeature(feature, layer, shouldZoom = false) {
  state.selected = feature;
  state.submarketLayer.setStyle(styleFeature);
  const targetLayer = layer || findLayerForFeature(feature);
  if (targetLayer) {
    targetLayer.setStyle(styleFeature(feature));
    if (shouldZoom) state.map.fitBounds(targetLayer.getBounds(), { padding: [50, 50], maxZoom: 10 });
  }
  renderSelected(feature.properties);
}

function findLayerForFeature(feature) {
  let match = null;
  state.submarketLayer.eachLayer(layer => {
    if (layer.feature.properties.SubmarketID === feature.properties.SubmarketID) match = layer;
  });
  return match;
}

function renderSelected(p) {
  const schools = state.schools.filter(s => s.properties.SubmarketID === p.SubmarketID);
  const counts = summarizeSchools(schools);
  const scoreSummary = scoreSummaryForSubmarket(p.DisplayName);
  const retail = retailSummaryForSubmarket(p.SubmarketID, p.AreaSqMi);
  const healthcare = healthcareSummaryForSubmarket(p.SubmarketID, p.AreaSqMi);
  const builder = builderSummaryForSubmarket(p.SubmarketID, p.AreaSqMi);
  const demo = demoForSubmarket(p.DisplayName);
  document.getElementById('selectedPanel').classList.remove('empty');
  document.getElementById('selectedPanel').innerHTML = `
    <h3 class="selected-title">${p.DisplayName}</h3>
    <p class="selected-meta">${p.Hub}<span class="sep">•</span>${p.SubmarketID}</p>
    <div class="metric-grid">
      <div class="metric"><div class="label">Area</div><div class="value">${fmt(p.AreaSqMi, ' sq mi')}</div></div>
      <div class="metric"><div class="label">Acres</div><div class="value">${fmt(Math.round(Number(p.Acres || 0)))}</div></div>
      <div class="metric"><div class="label">School Rating</div><div class="value">${fmtScore(scoreSummary.overall)}</div></div>
      <div class="metric"><div class="label">Median Income</div><div class="value">${fmtMoney(demo?.current?.median_household_income)}</div></div>
    </div>
    ${renderDemographicsCard(demo)}
    ${renderSchoolCountCard(counts, scoreSummary)}
    ${renderHealthcareCard(healthcare)}
    ${renderRetailCard(retail)}
    ${renderLifestyleCard(lifestyleSummaryForFeatures(state.features))}
    ${renderBuilderCard(builder)}
    <div class="focus-list">
      <div class="focus-row"><span>Boundaries</span><b>Verified</b></div>
      <div class="focus-row"><span>School Rating</span><b>${state.schoolsLoaded ? 'Loaded' : 'Ready'}</b></div>
      <div class="focus-row"><span>Healthcare</span><b>${healthcareDatasetBuilt() ? 'Loaded' : 'Layer Ready'}</b></div>
      <div class="focus-row"><span>Retail & Dining</span><b>${state.poisLoaded ? 'Loaded' : 'Ready'}</b></div>
      <div class="focus-row"><span>Lifestyle & Amenities</span><b>${state.lifestyleLoaded ? 'Loaded' : 'Ready'}</b></div>
      <div class="focus-row"><span>Demographics</span><b>${demo ? 'Loaded' : 'No Data'}</b></div>
      <div class="focus-row"><span>Builder Subdivisions</span><b>${state.buildersLoaded ? 'Loaded' : 'Ready'}</b></div>
    </div>
    <button class="profile-btn" type="button">View Market Profile <span>›</span></button>
  `;
  updateBuilderFilterPanel();
}

function getSearchResults(q) {
  if (!q) return state.searchIndex.slice(0, 5);
  return state.searchIndex
    .filter(item => item.keywords.includes(q))
    .sort((a, b) => scoreSearch(b, q) - scoreSearch(a, q))
    .slice(0, 10);
}

function scoreSearch(item, q) {
  const title = item.title.toLowerCase();
  const id = String(item.id || '').toLowerCase();
  const subtitle = item.subtitle.toLowerCase();
  if (id === q || title === q) return 100;
  if (id.startsWith(q) || title.startsWith(q)) return 80;
  if (subtitle.includes(q)) return 55;
  if (title.includes(q)) return 50;
  return 10;
}

function renderSearchResults(query) {
  const box = document.getElementById('searchResults');
  if (!box) return;
  const q = (query || '').trim().toLowerCase();
  const results = getSearchResults(q);
  const title = q ? 'Results' : 'Quick search';
  box.innerHTML = `<div class="results-title">${title}</div>` + results.map(item => `
    <button class="result-item" data-type="${item.type}" data-id="${item.id}">
      <span class="result-icon">${item.icon}</span>
      <span><b>${item.title}</b><small>${item.subtitle}</small></span>
    </button>
  `).join('') + `
    <div class="future-search-note">Search now includes submarkets${state.schoolsLoaded ? ' and schools' : ''}. Additional city, builder, retail, and lifestyle search will be added as those layers are loaded.</div>
  `;

  box.querySelectorAll('.result-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = state.searchIndex.find(x => x.type === btn.dataset.type && String(x.id) === btn.dataset.id);
      if (!item) return;
      if (item.type === 'School') selectSchool(item.school);
      else if (item.type === 'POI') selectPOI(item.poi);
      else if (item.type === 'Healthcare') selectHealthcare(item.facility);
      else if (item.type === 'Lifestyle') selectLifestyleAmenity(item.lifestyle);
      else if (item.type === 'Builder') selectBuilderSubdivision(item.builder);
      else selectFeature(item.feature, findLayerForFeature(item.feature), true);
    });
  });
}

function performSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  const q = input.value.trim().toLowerCase();
  if (!q) return;
  const results = getSearchResults(q);
  if (!results.length) return alert('No matching result found.');
  const first = results[0];
  if (first.type === 'School') selectSchool(first.school);
  else if (first.type === 'POI') selectPOI(first.poi);
  else if (first.type === 'Healthcare') selectHealthcare(first.facility);
  else if (first.type === 'Lifestyle') selectLifestyleAmenity(first.lifestyle);
  else if (first.type === 'Builder') selectBuilderSubdivision(first.builder);
  else selectFeature(first.feature, findLayerForFeature(first.feature), true);
}

function resetView() {
  state.selected = null;
  if (state.submarketLayer) {
    state.submarketLayer.setStyle(styleFeature);
    state.map.fitBounds(state.submarketLayer.getBounds(), { padding: [24, 24] });
  }
  renderHomeSummary();
}

function schoolType(props) {
  const name = String(props.NAME || '').toLowerCase();
  if (name.includes('elementary') || name.includes('elem')) return 'Elementary';
  if (name.includes('middle') || name.includes('junior high') || name.includes('jr high')) return 'Middle';
  if (name.includes('high school') || name.endsWith(' high') || name.includes('senior high')) return 'High';
  return 'Other';
}

function schoolIcon(type) {
  const cls = type === 'Elementary' ? 'school-elementary' : type === 'Middle' ? 'school-middle' : type === 'High' ? 'school-high' : 'school-other';
  const letter = type === 'Elementary' ? 'E' : type === 'Middle' ? 'M' : type === 'High' ? 'H' : 'S';
  return L.divIcon({ className: '', html: `<div class="school-marker ${cls}">${letter}</div>`, iconSize: [18,18], iconAnchor: [9,9] });
}

function schoolTypeLabel(type) {
  return type === 'Other' ? 'Others/Unknown' : type;
}

function schoolRatingBucket(feature) {
  const p = feature?.properties || {};
  const rating = normalizeGreatSchoolsRating(p.GreatSchoolsRating);
  if (rating !== null) return String(rating);
  return 'Not Rated';
}

function schoolPopupHtml(p) {
  const rating = normalizeGreatSchoolsRating(p.GreatSchoolsRating);
  const ratingText = rating !== null ? `${rating}/10` : ((p.SchoolType === 'Other' || p.RatingExcluded) ? 'Not Rated (Excluded)' : 'Not Rated');
  return `<div class="school-popup"><h3>${p.NAME}</h3><p><b>Type:</b> ${schoolTypeLabel(p.SchoolType || 'Other')}</p><p><b>GreatSchools:</b> ${ratingText}</p><p><b>Location:</b> ${p.CITY}, ${p.STATE}</p><p><b>County:</b> ${p.NMCNTY || ''}</p><p><b>Submarket:</b> ${p.SubmarketName || 'Outside submarket boundary'}</p><p><b>NCES ID:</b> ${p.NCESSCH || ''}</p></div>`;
}

function passesSchoolFilters(feature) {
  const p = feature?.properties || {};
  const type = p.SchoolType || 'Other';
  const typeKey = ['Elementary', 'Middle', 'High'].includes(type) ? type : 'Other';
  if (!state.schoolFilters.types[typeKey]) return false;
  const bucket = schoolRatingBucket(feature);
  return !!state.schoolFilters.ratings[bucket];
}

function schoolFilterCounts() {
  const total = state.schools.length;
  const visible = state.schools.filter(passesSchoolFilters).length;
  return { total, visible };
}

function refreshSchoolFilterSummary() {
  const panel = document.getElementById('schoolFilterPanel');
  const countEl = document.getElementById('schoolFilterCount');
  if (panel) panel.classList.toggle('active', !!document.getElementById('toggleSchools')?.checked);
  if (countEl) {
    const { total, visible } = schoolFilterCounts();
    if (!state.schoolsLoaded) countEl.textContent = 'Load Schools';
    else countEl.textContent = `${visible} visible • ${total} loaded`;
  }
  document.querySelectorAll('.school-rating-btn').forEach(btn => {
    const key = btn.dataset.ratingKey;
    btn.classList.toggle('active', !!state.schoolFilters.ratings[key]);
  });
  document.querySelectorAll('.school-type-filter').forEach(input => {
    const key = input.dataset.schoolType;
    if (key) input.checked = !!state.schoolFilters.types[key];
  });
}

function setAllSchoolRatings(value) {
  Object.keys(state.schoolFilters.ratings).forEach(key => {
    state.schoolFilters.ratings[key] = !!value;
  });
  refreshSchoolLayer();
  refreshSchoolFilterSummary();
}

function renderSchoolRatingButtons() {
  const container = document.getElementById('schoolRatingFilterList');
  if (!container) return;
  const keys = ['0','1','2','3','4','5','6','7','8','9','10','Not Rated'];
  container.innerHTML = keys.map(key => `<button type="button" class="school-rating-btn ${state.schoolFilters.ratings[key] ? 'active' : ''}" data-rating-key="${key}">${key}</button>`).join('');
  container.querySelectorAll('.school-rating-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.ratingKey;
      state.schoolFilters.ratings[key] = !state.schoolFilters.ratings[key];
      refreshSchoolLayer();
      refreshSchoolFilterSummary();
    });
  });
}

function refreshSchoolLayer() {
  if (!state.schoolsLoaded) return;
  const wasVisible = !!(state.schoolLayer && state.map && state.map.hasLayer(state.schoolLayer));
  if (state.schoolLayer && state.map && state.map.hasLayer(state.schoolLayer)) state.map.removeLayer(state.schoolLayer);
  const visibleSchools = state.schools.filter(passesSchoolFilters);
  state.schoolLayer = L.geoJSON({ type: 'FeatureCollection', features: visibleSchools }, {
    pointToLayer: (feature, latlng) => { const marker = L.marker(latlng, { icon: schoolIcon(feature.properties.SchoolType) }); marker.feature = feature; marker._atlasDirectionsLabel = feature.properties?.NAME || 'School'; return marker; },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;
      layer.bindPopup(schoolPopupHtml(p));
      enableMarkerHoverPopup(layer);
      layer.on('click', () => { if (!state.directions.active) selectSchool(feature, false); });
      layer.on('dblclick', () => { if (!state.directions.active) selectSchool(feature, true); });
    }
  });
  if (wasVisible || document.getElementById('toggleSchools')?.checked) state.schoolLayer.addTo(state.map);
  refreshSchoolFilterSummary();
}

function pointInRing(point, ring) {
  const x = point[0], y = point[1];
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInFeature(point, feature) {
  const geom = feature.geometry;
  if (!geom) return false;
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  return polys.some(poly => pointInRing(point, poly[0]));
}

function assignSchoolToSubmarket(school) {
  const coords = school.geometry.coordinates;
  const match = state.features.find(f => pointInFeature(coords, f));
  if (match) {
    school.properties.SubmarketID = match.properties.SubmarketID;
    school.properties.SubmarketName = match.properties.DisplayName;
    school.properties.Hub = match.properties.Hub;
  } else {
    school.properties.SubmarketID = '';
    school.properties.SubmarketName = '';
    school.properties.Hub = '';
  }
}

function bboxForSubmarkets() {
  const pts = [];
  state.features.forEach(f => {
    const geom = f.geometry;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    polys.forEach(poly => poly.forEach(ring => ring.forEach(pt => pts.push(pt))));
  });
  const xs = pts.map(p => p[0]);
  const ys = pts.map(p => p[1]);
  return [Math.min(...xs)-0.15, Math.min(...ys)-0.15, Math.max(...xs)+0.15, Math.max(...ys)+0.15];
}

async function loadSchools(showLayer = false) {
  if (state.schoolsLoaded) {
    if (showLayer && state.schoolLayer && !state.map.hasLayer(state.schoolLayer)) state.schoolLayer.addTo(state.map);
    return;
  }
  document.getElementById('schoolCountBadge').textContent = 'Loading...';
  const bbox = bboxForSubmarkets();
  const params = new URLSearchParams({
    where: "STATE in ('AL','FL')",
    outFields: 'NCESSCH,LEAID,NAME,STREET,CITY,STATE,ZIP,NMCNTY,LAT,LON,SCHOOLYEAR',
    geometry: bbox.join(','),
    geometryType: 'esriGeometryEnvelope',
    inSR: '4326',
    spatialRel: 'esriSpatialRelIntersects',
    returnGeometry: 'true',
    outSR: '4326',
    f: 'geojson'
  });
  let data = null;
  let lastError = null;
  for (const endpoint of NCES_URLS) {
    try {
      const response = await fetch(`${endpoint}?${params.toString()}`);
      if (!response.ok) throw new Error(`NCES request failed with HTTP ${response.status}`);
      const candidate = await response.json();
      if (candidate.error) {
        throw new Error(candidate.error.message || 'NCES returned an ArcGIS service error');
      }
      if (!Array.isArray(candidate.features)) {
        throw new Error('NCES response did not contain a GeoJSON feature collection');
      }
      data = candidate;
      break;
    } catch (err) {
      lastError = err;
      console.warn(`School data source failed: ${endpoint}`, err);
    }
  }
  if (!data) throw lastError || new Error('No NCES school data source was available');
  state.schools = (data.features || []).filter(f => f.geometry && f.geometry.coordinates).map(f => {
    const inferredType = schoolType(f.properties);
    const ratingRec = ratingForSchoolName(f.properties);
    f.properties.SchoolType = (ratingRec && ratingRec.SchoolType) ? ratingRec.SchoolType : inferredType;
    if (ratingRec) {
      f.properties.GreatSchoolsRating = ratingRec.Rating;
      f.properties.RatingSubmarket = ratingRec.Submarket;
      f.properties.RatingSchoolType = ratingRec.SchoolType;
      f.properties.RatingExcluded = !!ratingRec.Excluded;
      f.properties.RatingExcludedReason = ratingRec.ExcludedReason || '';
    }
    assignSchoolToSubmarket(f);
    return f;
  });

  refreshSchoolLayer();
  if (showLayer && state.schoolLayer && !state.map.hasLayer(state.schoolLayer)) state.schoolLayer.addTo(state.map);
  state.schoolsLoaded = true;
  buildSearchIndex();
  { const input = document.getElementById('searchInput'); if (input) renderSearchResults(input.value || ''); }
  document.getElementById('schoolCountBadge').textContent = `${state.schools.length} loaded`;
  refreshSchoolFilterSummary();
  renderRelease(state.metadata);
  if (state.mapTheme === 'schools' && state.submarketLayer) state.submarketLayer.setStyle(styleFeature);
  if (state.selected) renderSelected(state.selected.properties); else renderHomeSummary();
}

function selectSchool(school, shouldZoom = true) {
  if (!state.schoolsLoaded && !state.schoolLayer) return;
  if (!state.map.hasLayer(state.schoolLayer)) state.schoolLayer.addTo(state.map);
  document.getElementById('toggleSchools').checked = true;
  const coords = school.geometry.coordinates;
  if (shouldZoom) state.map.setView([coords[1], coords[0]], 13);
  let target = null;
  state.schoolLayer.eachLayer(layer => {
    if (layer.feature && layer.feature.properties.NCESSCH === school.properties.NCESSCH) target = layer;
  });
  if (target) {
    target.openPopup();
    return;
  }
  const p = school.properties || {};
  L.popup({ closeButton: true, autoPan: true })
    .setLatLng([coords[1], coords[0]])
    .setContent(schoolPopupHtml(p))
    .openOn(state.map);
}

let googleMapsApiPromise = null;

function loadGoogleMapsApi() {
  if (globalThis.google?.maps?.Map && globalThis.google?.maps?.StreetViewService) {
    return Promise.resolve(globalThis.google.maps);
  }
  if (googleMapsApiPromise) return googleMapsApiPromise;

  googleMapsApiPromise = new Promise((resolve, reject) => {
    const callbackName = '__scopeGoogleMapsReady';
    const existing = document.querySelector('script[data-scope-google-maps="true"]');
    let timeoutId = null;
    const cleanup = () => {
      if (timeoutId) clearTimeout(timeoutId);
      try { delete globalThis[callbackName]; } catch (_) { globalThis[callbackName] = undefined; }
    };
    globalThis[callbackName] = () => {
      cleanup();
      if (globalThis.google?.maps) resolve(globalThis.google.maps);
      else reject(new Error('Google Maps loaded without the Maps JavaScript API.'));
    };
    if (existing) existing.remove();
    const script = document.createElement('script');
    script.dataset.scopeGoogleMaps = 'true';
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_BROWSER_API_KEY)}&v=weekly&loading=async&callback=${callbackName}`;
    script.onerror = () => {
      cleanup();
      googleMapsApiPromise = null;
      script.remove();
      reject(new Error('Google Maps could not be loaded. Check the API key, billing, and website restrictions.'));
    };
    timeoutId = setTimeout(() => {
      cleanup();
      googleMapsApiPromise = null;
      script.remove();
      reject(new Error('Google Maps took too long to load. Check the API key and connection.'));
    }, 20000);
    document.head.appendChild(script);
  });
  return googleMapsApiPromise;
}

function setStreetViewStatus(message = '', isError = false) {
  const sidebarStatus = document.getElementById('streetViewSidebarStatus');
  if (sidebarStatus) {
    sidebarStatus.textContent = message;
    sidebarStatus.classList.toggle('active', !!message);
    sidebarStatus.classList.toggle('error', !!message && isError);
  }
  const mapNotice = document.getElementById('streetViewMapNotice');
  if (mapNotice && state.streetView.active) {
    mapNotice.textContent = message || 'Blue roads have Street View imagery. Click a blue road to open it.';
    mapNotice.hidden = false;
    mapNotice.classList.toggle('error', isError);
  }
}

function updateStreetViewUI() {
  const button = document.getElementById('streetViewToggle');
  if (!button) return;
  const label = document.getElementById('streetViewToggleLabel');
  button.disabled = !!state.streetView.loading;
  button.classList.toggle('active', !!state.streetView.active);
  button.setAttribute('aria-pressed', state.streetView.active ? 'true' : 'false');
  const text = state.streetView.loading
    ? 'Loading Street View…'
    : (state.streetView.active ? 'Exit Street View' : 'Street View');
  if (label) label.textContent = text;
  else button.textContent = text;
}

function closeStreetViewPanorama() {
  const modal = document.getElementById('streetViewModal');
  modal?.classList.remove('active');
  modal?.setAttribute('aria-hidden', 'true');
  if (state.streetView.panorama) state.streetView.panorama.setVisible(false);
  if (state.streetView.active) {
    setStreetViewStatus('Blue roads have Street View imagery. Click a blue road to open it.');
  }
}

function streetViewModalOpen() {
  return document.getElementById('streetViewModal')?.classList.contains('active') || false;
}

function openStreetViewPanorama(data) {
  const location = data?.location;
  if (!location?.pano || !location?.latLng) {
    setStreetViewStatus('Street View imagery was not available at that point. Try another blue road.', true);
    return;
  }
  const modal = document.getElementById('streetViewModal');
  const panoramaElement = document.getElementById('streetViewPanorama');
  const subtitle = document.getElementById('streetViewModalSubtitle');
  if (!modal || !panoramaElement || !globalThis.google?.maps) return;
  const lat = location.latLng.lat();
  const lng = location.latLng.lng();
  if (subtitle) subtitle.textContent = location.description || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');

  if (!state.streetView.panorama) {
    state.streetView.panorama = new google.maps.StreetViewPanorama(panoramaElement, {
      pano: location.pano,
      pov: { heading: 0, pitch: 0 },
      zoom: 1,
      addressControl: true,
      clickToGo: true,
      fullscreenControl: true,
      motionTracking: false,
      linksControl: true,
      panControl: true,
      zoomControl: true,
      visible: true
    });
  } else {
    state.streetView.panorama.setPano(location.pano);
    state.streetView.panorama.setPov({ heading: 0, pitch: 0 });
    state.streetView.panorama.setVisible(true);
    google.maps.event.trigger(state.streetView.panorama, 'resize');
  }
  state.streetView.googleMap?.panTo(location.latLng);
  setStreetViewStatus('Street View is open. Close the window to choose another blue road.');
}

async function handleStreetViewMapClick(event) {
  if (!state.streetView.active || !event?.latLng || !state.streetView.service) return;
  const requestId = ++state.streetView.requestId;
  setStreetViewStatus('Finding the closest Street View panorama…');
  try {
    const response = await state.streetView.service.getPanorama({
      location: event.latLng,
      radius: 50,
      preference: google.maps.StreetViewPreference.NEAREST
    });
    if (requestId !== state.streetView.requestId || !state.streetView.active) return;
    openStreetViewPanorama(response.data);
  } catch (err) {
    if (requestId !== state.streetView.requestId || !state.streetView.active) return;
    console.warn('No Street View panorama was found near the selected point.', err);
    setStreetViewStatus('No Street View imagery was found there. Click directly on a blue road.', true);
  }
}

function resizeStreetViewMap() {
  if (!state.streetView.active || !state.streetView.googleMap || !globalThis.google?.maps) return;
  const center = state.streetView.googleMap.getCenter();
  google.maps.event.trigger(state.streetView.googleMap, 'resize');
  if (center) state.streetView.googleMap.setCenter(center);
}

async function setStreetViewMode(enabled) {
  const next = !!enabled;
  if (!next) {
    ++state.streetView.requestId;
    closeStreetViewPanorama();
    if (state.streetView.active && state.streetView.googleMap && state.map) {
      const center = state.streetView.googleMap.getCenter();
      const zoom = state.streetView.googleMap.getZoom();
      if (center) {
        state.map.setView(
          [center.lat(), center.lng()],
          Number.isFinite(zoom) ? zoom : state.map.getZoom(),
          { animate: false }
        );
      }
    }
    state.streetView.active = false;
    state.streetView.loading = false;
    state.streetView.coverageLayer?.setMap(null);
    document.body.classList.remove('street-view-mode');
    document.getElementById('streetViewMap')?.classList.remove('active');
    document.getElementById('streetViewMap')?.setAttribute('aria-hidden', 'true');
    const notice = document.getElementById('streetViewMapNotice');
    if (notice) notice.hidden = true;
    setStreetViewStatus('');
    updateStreetViewUI();
    setTimeout(() => state.map?.invalidateSize(), 0);
    return;
  }

  if (state.streetView.active || state.streetView.loading) return;
  const activationId = ++state.streetView.requestId;
  state.streetView.loading = true;
  updateStreetViewUI();
  setStreetViewStatus('Loading Google Street View coverage…');

  try {
    if (marketSnapshotModeActive()) resetMarketSnapshotMode();
    closeMarketSnapshotModal();
    if (state.directions?.active) endDirections();
    state.map?.closePopup();
    await loadGoogleMapsApi();
    if (activationId !== state.streetView.requestId) return;

    const mapElement = document.getElementById('streetViewMap');
    if (!mapElement || !state.map) throw new Error('Street View map container is unavailable.');
    const leafCenter = state.map.getCenter();
    const leafZoom = state.map.getZoom();
    state.streetView.lastLeafletView = { center: leafCenter, zoom: leafZoom };
    state.streetView.active = true;
    document.body.classList.add('street-view-mode');
    mapElement.classList.add('active');
    mapElement.setAttribute('aria-hidden', 'false');

    if (!state.streetView.googleMap) {
      state.streetView.googleMap = new google.maps.Map(mapElement, {
        center: { lat: leafCenter.lat, lng: leafCenter.lng },
        zoom: leafZoom,
        mapTypeId: 'roadmap',
        streetViewControl: false,
        mapTypeControl: true,
        fullscreenControl: true,
        zoomControl: true,
        clickableIcons: false,
        gestureHandling: 'greedy'
      });
      state.streetView.coverageLayer = new google.maps.StreetViewCoverageLayer();
      state.streetView.service = new google.maps.StreetViewService();
      state.streetView.clickListener = state.streetView.googleMap.addListener('click', handleStreetViewMapClick);
    } else {
      state.streetView.googleMap.setCenter({ lat: leafCenter.lat, lng: leafCenter.lng });
      state.streetView.googleMap.setZoom(leafZoom);
    }
    state.streetView.coverageLayer.setMap(state.streetView.googleMap);
    const notice = document.getElementById('streetViewMapNotice');
    if (notice) notice.hidden = false;
    state.streetView.loading = false;
    updateStreetViewUI();
    setStreetViewStatus('Blue roads have Street View imagery. Click a blue road to open it.');
    setTimeout(resizeStreetViewMap, 0);
  } catch (err) {
    if (activationId !== state.streetView.requestId) return;
    console.error('Street View mode could not be started.', err);
    state.streetView.active = false;
    state.streetView.loading = false;
    document.body.classList.remove('street-view-mode');
    document.getElementById('streetViewMap')?.classList.remove('active');
    const message = err?.message || 'Google Street View could not be loaded.';
    setStreetViewStatus(message, true);
    updateStreetViewUI();
  }
}

function bindUI() {
  bindPersistentDetails();
  document.getElementById('sidebarToggle').addEventListener('click', () => {
    document.getElementById('appShell').classList.toggle('collapsed');
    setTimeout(() => {
      state.map && state.map.invalidateSize();
      resizeStreetViewMap();
    }, 260);
  });
  const topSearchBtn = document.getElementById('topSearchBtn');
  if (topSearchBtn) {
    topSearchBtn.addEventListener('click', () => {
      document.getElementById('appShell').classList.remove('collapsed');
      setTimeout(() => {
        state.map && state.map.invalidateSize();
        resizeStreetViewMap();
        const input = document.getElementById('searchInput');
        if (input) input.focus();
      }, 250);
    });
  }
  const searchBtn = document.getElementById('searchBtn');
  if (searchBtn) searchBtn.addEventListener('click', performSearch);
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') performSearch(); });
    searchInput.addEventListener('input', e => renderSearchResults(e.target.value));
  }
  document.getElementById('resetBtn').addEventListener('click', resetView);
  document.getElementById('toggleSubmarkets').addEventListener('change', e => {
    if (!state.submarketLayer) return;
    if (e.target.checked && !isClearMapTheme()) state.submarketLayer.addTo(state.map);
    else state.map.removeLayer(state.submarketLayer);
  });
  document.getElementById('toggleHomeSize')?.addEventListener('change', applyMapTheme);
  document.getElementById('toggleAddresses')?.addEventListener('change', e => {
    setAddressesEnabled(e.target.checked);
  });
  document.getElementById('toggleParcels')?.addEventListener('change', e => {
    setParcelsEnabled(e.target.checked);
  });
  document.getElementById('toggleParcelDimensions')?.addEventListener('change', e => {
    setParcelDimensionsEnabled(e.target.checked);
  });
  state.map.on('moveend zoomend', scheduleAddressRefresh);
  state.map.on('moveend zoomend', scheduleParcelRefresh);
  state.map.on('movestart', () => {
    cancelParcelOverviewClick();
    if (state.parcelSelectedLayer) clearParcelSelection(true);
    if (state.parcelDimensionsEnabled) clearParcelDimensionLabels(false);
  });
  document.getElementById('toggleSchools').addEventListener('change', async e => {
    try {
      if (e.target.checked) {
        // When the school layer is turned on, start with all school ratings visible.
        setAllSchoolRatings(true);
        await loadSchools(true);
        if (state.schoolLayer && !state.map.hasLayer(state.schoolLayer)) state.schoolLayer.addTo(state.map);
        document.getElementById('mapThemeSelect').value = 'schools';
        setMapTheme('schools');
      } else if (state.schoolLayer) {
        state.map.removeLayer(state.schoolLayer);
        // When the school layer is turned off, return the map to the standard Hub View.
        document.getElementById('mapThemeSelect').value = state.returnTheme || 'hub';
        setMapTheme(state.returnTheme || 'hub');
      }
      refreshSchoolFilterSummary();
    } catch (err) {
      console.error(err);
      e.target.checked = false;
      document.getElementById('schoolCountBadge').textContent = 'Error';
      alert('The school layer could not be loaded from NCES. Try again later.');
    }
  });
  document.querySelectorAll('.school-type-filter').forEach(input => {
    input.addEventListener('change', e => {
      const key = e.target.dataset.schoolType;
      if (!key) return;
      state.schoolFilters.types[key] = e.target.checked;
      refreshSchoolLayer();
      refreshSchoolFilterSummary();
    });
  });
  renderSchoolRatingButtons();
  refreshSchoolFilterSummary();
  document.getElementById('schoolRatingsSelectAll')?.addEventListener('click', () => setAllSchoolRatings(true));
  document.getElementById('schoolRatingsClearAll')?.addEventListener('click', () => setAllSchoolRatings(false));
  document.getElementById('toggleRetail').addEventListener('change', async e => {
    try {
      if (e.target.checked) {
        await loadPOIs(true);
        if (state.poiLayer && !state.map.hasLayer(state.poiLayer)) state.poiLayer.addTo(state.map);
        document.getElementById('mapThemeSelect').value = 'retail';
        setMapTheme('retail');
      } else if (state.poiLayer) {
        state.map.removeLayer(state.poiLayer);
        if (document.getElementById('mapThemeSelect').value === 'retail') {
          document.getElementById('mapThemeSelect').value = state.returnTheme || 'hub';
          setMapTheme(state.returnTheme || 'hub');
        }
      }
      updateRetailFilterPanel();
    } catch (err) {
      console.error(err);
      e.target.checked = false;
      document.getElementById('retailCountBadge').textContent = 'Error';
      alert('Retail & Dining could not be loaded from OpenStreetMap right now. Try again later.');
    }
  });
  document.querySelectorAll('.retail-filter').forEach(input => {
    input.addEventListener('change', e => {
      const key = e.target.dataset.retailFilter;
      if (!key) return;
      state.retailFilters[key] = e.target.checked;
      applyRetailFilters();
    });
  });
  const retailSearchInput = document.getElementById('retailSearchInput');
  retailSearchInput?.addEventListener('input', e => {
    renderRetailSearchSuggestions(e.currentTarget.value);
  });
  retailSearchInput?.addEventListener('focus', e => {
    renderRetailSearchSuggestions(e.currentTarget.value);
  });
  retailSearchInput?.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const box = document.getElementById('retailSearchSuggestions');
      if (box) box.classList.remove('active');
      return;
    }
    if (e.key !== 'Enter') return;
    e.preventDefault();
    applyRetailSearch(e.currentTarget.value, true);
  });
  retailSearchInput?.addEventListener('search', e => {
    if (!e.currentTarget.value) clearRetailSearch();
  });
  document.getElementById('retailSearchBtn')?.addEventListener('click', () => {
    const value = document.getElementById('retailSearchInput')?.value || '';
    applyRetailSearch(value, true);
  });
  document.getElementById('retailSearchClear')?.addEventListener('click', clearRetailSearch);
  document.addEventListener('click', e => {
    const box = document.getElementById('retailSearchSuggestions');
    const input = document.getElementById('retailSearchInput');
    if (!box || !box.classList.contains('active')) return;
    if (box.contains(e.target) || input?.contains(e.target)) return;
    box.classList.remove('active');
  });
  document.getElementById('toggleLifestyle').addEventListener('change', async e => {
    try {
      if (e.target.checked) {
        await loadLifestyle(true);
        if (state.lifestyleLayer && !state.map.hasLayer(state.lifestyleLayer)) state.lifestyleLayer.addTo(state.map);
        document.getElementById('mapThemeSelect').value = 'lifestyle';
        setMapTheme('lifestyle');
      } else if (state.lifestyleLayer) {
        state.map.removeLayer(state.lifestyleLayer);
        if (document.getElementById('mapThemeSelect').value === 'lifestyle') {
          document.getElementById('mapThemeSelect').value = state.returnTheme || 'hub';
          setMapTheme(state.returnTheme || 'hub');
        }
      }
      updateLifestyleFilterPanel();
    } catch (err) {
      console.error(err);
      e.target.checked = false;
      document.getElementById('lifestyleCountBadge').textContent = 'Error';
      alert('Lifestyle & Amenities could not be loaded from OpenStreetMap right now. Try again later.');
    }
  });
  document.querySelectorAll('.lifestyle-filter').forEach(input => {
    input.addEventListener('change', e => {
      const key = e.target.dataset.lifestyleFilter;
      if (!key) return;
      state.lifestyleFilters[key] = e.target.checked;
      applyLifestyleFilters();
    });
  });


  document.getElementById('toggleBuilders').addEventListener('change', async e => {
    try {
      if (e.target.checked) {
        state.builderFilters.SingleFamily = true;
        state.builderFilters.Townhomes = false;
        state.builderFilters.Active = true;
        state.builderFilters.Future = true;
        state.builderFilters.BuiltOut = false;
        state.builderFilters.SelectedCommunities = false;
        state.builderFilters.BuilderNames = {};
        document.querySelectorAll('.builder-filter').forEach(input => {
          const key = input.dataset.builderFilter;
          if (key && Object.prototype.hasOwnProperty.call(state.builderFilters, key)) input.checked = !!state.builderFilters[key];
        });
        await loadBuilders(true);
        if (state.builderLayer && !state.map.hasLayer(state.builderLayer)) state.builderLayer.addTo(state.map);
        rebuildNewDealsLayer();
        document.getElementById('mapThemeSelect').value = 'builders';
        setMapTheme('builders');
      } else if (state.builderLayer) {
        if (state.builderFilters.SelectedCommunities) {
          state.builderFilters.SelectedCommunities = false;
          const selectedInput = document.querySelector('.builder-filter[data-builder-filter="SelectedCommunities"]');
          if (selectedInput) selectedInput.checked = false;
          rebuildNewDealsLayer();
        }
        state.map.removeLayer(state.builderLayer);
        document.getElementById('mapThemeSelect').value = state.returnTheme || 'hub';
        setMapTheme(state.returnTheme || 'hub');
      }
    } catch (err) {
      console.error(err);
      e.target.checked = false;
      document.getElementById('builderCountBadge').textContent = 'Error';
      alert('Builder subdivisions could not be loaded.');
    }
  });
  document.querySelectorAll('.builder-filter').forEach(input => {
    input.addEventListener('change', e => {
      const key = e.target.dataset.builderFilter;
      if (!key) return;
      const wasSelectedMode = !!state.builderFilters.SelectedCommunities;
      if (key === 'SelectedCommunities' && e.target.checked) {
        ['SingleFamily', 'Townhomes', 'Active', 'Future', 'BuiltOut'].forEach(filterKey => {
          state.builderFilters[filterKey] = false;
          const filterInput = document.querySelector(`.builder-filter[data-builder-filter="${filterKey}"]`);
          if (filterInput) filterInput.checked = false;
        });
        state.newDealFilters.newDeal = false;
        state.newDealFilters.coldLead = false;
        state.newDealFilters.deadDeal = false;
        state.newDealFilters.greenfolderedDeal = false;
        state.newDealsAddMode = false;
        state.newDealsAddCategory = null;
        state.newDealsAddCategoryChooserOpen = false;
        const newDealsToggle = document.getElementById('toggleNewDeals');
        const coldDealsToggle = document.getElementById('toggleColdDeals');
        const deadDealsToggle = document.getElementById('toggleDeadDeals');
        const greenfolderedDealsToggle = document.getElementById('toggleGreenfolderedDeals');
        if (newDealsToggle) newDealsToggle.checked = false;
        if (coldDealsToggle) coldDealsToggle.checked = false;
        if (deadDealsToggle) deadDealsToggle.checked = false;
        if (greenfolderedDealsToggle) greenfolderedDealsToggle.checked = false;
        state.builderLabelsVisible = true;
        const labelsToggle = document.getElementById('toggleBuilderLabels');
        if (labelsToggle) labelsToggle.checked = true;
      } else if (key !== 'SelectedCommunities' && e.target.checked && state.builderFilters.SelectedCommunities) {
        state.builderFilters.SelectedCommunities = false;
        const selectedInput = document.querySelector('.builder-filter[data-builder-filter="SelectedCommunities"]');
        if (selectedInput) selectedInput.checked = false;
      }
      state.builderFilters[key] = e.target.checked;
      applyBuilderFilters();
      if (key === 'SelectedCommunities' || wasSelectedMode) rebuildNewDealsLayer();
      updateNewDealsUI();
    });
  });
  document.getElementById('toggleBuilderLabels')?.addEventListener('change', e => {
    state.builderLabelsVisible = !!e.target.checked;
    refreshScopePinLabels();
  });

  const handlePrivateDealCategoryToggle = async (e, category) => {
    state.newDealFilters[category] = !!e.target.checked;
    if (e.target.checked) {
      const ok = await authorizeNewDealEditing();
      if (!ok) {
        e.target.checked = false;
        state.newDealFilters[category] = false;
        const pipelineToggle = document.getElementById('toggleDealPipeline');
        const pipelineDetails = document.getElementById('dealPipelineDetails');
        if (pipelineToggle) pipelineToggle.checked = false;
        if (pipelineDetails) pipelineDetails.hidden = true;
        rebuildNewDealsLayer();
        updateNewDealsUI();
        return;
      }
      e.target.checked = true;
      state.newDealFilters[category] = true;
      subscribeToPrivateNewDeals();
    }
    if (e.target.checked && state.builderFilters.SelectedCommunities) {
      state.builderFilters.SelectedCommunities = false;
      const selectedInput = document.querySelector('.builder-filter[data-builder-filter="SelectedCommunities"]');
      if (selectedInput) selectedInput.checked = false;
      applyBuilderFilters();
    }
    if (category === state.newDealsAddCategory && !e.target.checked && state.newDealsAddMode) await setNewDealAddMode(false);
    rebuildNewDealsLayer();
    if (!anyNewDealCategoryEnabled()) state.newDealsListExpanded = false;
    updateNewDealsUI();
  };
  const dealPipelineToggle = document.getElementById('toggleDealPipeline');
  const dealPipelineDetails = document.getElementById('dealPipelineDetails');
  dealPipelineToggle?.addEventListener('change', async event => {
    if (event.target.checked) {
      const allowed = await authorizeNewDealEditing();
      if (!allowed) {
        event.target.checked = false;
        if (dealPipelineDetails) dealPipelineDetails.hidden = true;
        return;
      }
      if (dealPipelineDetails) dealPipelineDetails.hidden = false;
      subscribeToPrivateNewDeals();
      updateNewDealsAuthUI();
      return;
    }

    if (dealPipelineDetails) dealPipelineDetails.hidden = true;
    state.newDealFilters.newDeal = false;
    state.newDealFilters.coldLead = false;
    state.newDealFilters.deadDeal = false;
    state.newDealFilters.greenfolderedDeal = false;
    ['toggleNewDeals', 'toggleColdDeals', 'toggleDeadDeals', 'toggleGreenfolderedDeals'].forEach(id => {
      const input = document.getElementById(id);
      if (input) input.checked = false;
    });
    state.newDealsListExpanded = false;
    state.newDealsAddMode = false;
    state.newDealsAddCategory = null;
    state.newDealsAddCategoryChooserOpen = false;
    rebuildNewDealsLayer();
    updateNewDealsUI();
  });

  document.getElementById('toggleNewDeals')?.addEventListener('change', e => handlePrivateDealCategoryToggle(e, NEW_DEAL_CATEGORY.NEW_DEAL));
  document.getElementById('toggleColdDeals')?.addEventListener('change', e => handlePrivateDealCategoryToggle(e, NEW_DEAL_CATEGORY.COLD_LEAD));
  document.getElementById('toggleDeadDeals')?.addEventListener('change', e => handlePrivateDealCategoryToggle(e, NEW_DEAL_CATEGORY.DEAD_DEAL));
  document.getElementById('toggleGreenfolderedDeals')?.addEventListener('change', e => handlePrivateDealCategoryToggle(e, NEW_DEAL_CATEGORY.GREENFOLDERED_DEAL));
  document.getElementById('toggleNewDealsList')?.addEventListener('click', async () => {
    if (!newDealAuthorizedUser(state.newDealsUser)) {
      if (!(await authorizeNewDealEditing())) return;
      subscribeToPrivateNewDeals();
    }
    if (!anyNewDealCategoryEnabled() && !state.builderFilters.SelectedCommunities) {
      state.newDealFilters.newDeal = true;
      state.newDealFilters.coldLead = true;
      state.newDealFilters.deadDeal = true;
      const newDealsToggle = document.getElementById('toggleNewDeals');
      const coldDealsToggle = document.getElementById('toggleColdDeals');
      const deadDealsToggle = document.getElementById('toggleDeadDeals');
      if (newDealsToggle) newDealsToggle.checked = true;
      if (coldDealsToggle) coldDealsToggle.checked = true;
      if (deadDealsToggle) deadDealsToggle.checked = true;
      rebuildNewDealsLayer();
    }
    state.newDealsListExpanded = !state.newDealsListExpanded;
    renderNewDealsSidebarList();
    updateNewDealsUI();
  });
  document.getElementById('addNewDealPin')?.addEventListener('click', () => {
    promptForNewDealAddCategory();
  });
  document.querySelectorAll('[data-deal-add-category]').forEach(btn => {
    btn.addEventListener('click', () => {
      setNewDealAddMode(true, btn.dataset.dealAddCategory);
    });
  });
  const newDealPlaceInput = document.getElementById('newDealPlaceSearch');
  newDealPlaceInput?.addEventListener('input', scheduleNewDealPlaceSuggestions);
  newDealPlaceInput?.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && newDealPlaceSuggestions.length) { e.preventDefault(); setNewDealPlaceActiveIndex(newDealPlaceActiveIndex < 0 ? 0 : newDealPlaceActiveIndex + 1); }
    else if (e.key === 'ArrowUp' && newDealPlaceSuggestions.length) { e.preventDefault(); setNewDealPlaceActiveIndex(newDealPlaceActiveIndex <= 0 ? newDealPlaceSuggestions.length - 1 : newDealPlaceActiveIndex - 1); }
    else if (e.key === 'Enter' && newDealPlaceSuggestions.length) { e.preventDefault(); selectNewDealPlaceSuggestion(newDealPlaceActiveIndex >= 0 ? newDealPlaceActiveIndex : 0); }
    else if (e.key === 'Escape') { clearNewDealPlaceSuggestions(); }
  });
  newDealPlaceInput?.addEventListener('blur', () => setTimeout(clearNewDealPlaceSuggestions, 120));
  document.addEventListener('click', e => { if (!e.target?.closest?.('.new-deal-place-search')) { clearNewDealPlaceSuggestions(); } });

  document.getElementById('newDealCoordinateSearchBtn')?.addEventListener('click', navigateToNewDealCoordinates);
  document.getElementById('newDealCoordinateSearch')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      navigateToNewDealCoordinates();
    }
  });

  document.getElementById('toggleHealthcare').addEventListener('change', async e => {
    try {
      if (e.target.checked) {
        await loadHealthcare(true);
        if (state.healthcareLayer && !state.map.hasLayer(state.healthcareLayer)) state.healthcareLayer.addTo(state.map);
        document.getElementById('mapThemeSelect').value = 'healthcare';
        setMapTheme('healthcare');
      } else if (state.healthcareLayer) {
        state.map.removeLayer(state.healthcareLayer);
        document.getElementById('mapThemeSelect').value = state.returnTheme || 'hub';
        setMapTheme(state.returnTheme || 'hub');
      }
    } catch (err) {
      console.error(err);
      e.target.checked = false;
      document.getElementById('healthcareCountBadge').textContent = 'Error';
      alert('Healthcare facilities could not be loaded. Run the Healthcare builder or try again later.');
    }
  });
  const demoToggle = document.getElementById('toggleDemographics');
  if (demoToggle) {
    demoToggle.addEventListener('change', e => {
      // Demographics intentionally opens in Median Income, but turning the
      // layer back off should always restore the standard Hub View.
      const nextTheme = e.target.checked ? 'income' : 'hub';
      document.getElementById('mapThemeSelect').value = nextTheme;
      setMapTheme(nextTheme);
    });
  }

  const snapshotButton = document.getElementById('marketSnapshotToggle');
  const snapshotPanel = document.getElementById('marketSnapshotRadiusPanel');
  if (snapshotButton) {
    snapshotButton.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (marketSnapshotModeActive()) resetMarketSnapshotMode();
      else setMarketSnapshotMode(true, null);
    });
  }
  document.querySelectorAll('.market-snapshot-radius').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      const radius = Number(e.currentTarget.dataset.radius);
      if (!Number.isFinite(radius)) return;
      setMarketSnapshotMode(true, radius);
      snapshotPanel?.querySelectorAll('.market-snapshot-radius').forEach(b => b.classList.toggle('active', Number(b.dataset.radius) === radius));
    });
  });
  document.getElementById('marketSnapshotClose')?.addEventListener('click', closeMarketSnapshotModal);
  document.getElementById('marketSnapshotModal')?.addEventListener('click', e => {
    if (e.target && e.target.id === 'marketSnapshotModal') closeMarketSnapshotModal();
  });

  document.getElementById('directionsToggle')?.addEventListener('click', () => {
    if (state.directions.active) endDirections();
    else beginDirections();
  });
  document.getElementById('streetViewToggle')?.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    setStreetViewMode(!state.streetView.active);
  });
  document.getElementById('streetViewClose')?.addEventListener('click', closeStreetViewPanorama);
  document.getElementById('streetViewModal')?.addEventListener('click', e => {
    if (e.target && e.target.id === 'streetViewModal') closeStreetViewPanorama();
  });

  document.getElementById('marketQuickviewToggle')?.addEventListener('click', toggleMarketQuickviewMode);
  document.querySelectorAll('.market-quickview-radius').forEach(btn => {
    btn.addEventListener('click', () => {
      const radius = Number(btn.dataset.radius);
      setMarketQuickviewMode(true, radius);
    });
  });
  document.getElementById('marketQuickviewClose')?.addEventListener('click', closeMarketQuickviewModal);
  document.getElementById('marketQuickviewModal')?.addEventListener('click', e => {
    if (e.target && e.target.id === 'marketQuickviewModal') closeMarketQuickviewModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (streetViewModalOpen()) {
        closeStreetViewPanorama();
        return;
      }
      if (state.streetView.active || state.streetView.loading) {
        setStreetViewMode(false);
        return;
      }
      if (state.directions && state.directions.active) endDirections();
      if (state.newDealsAddMode || state.newDealsAddCategoryChooserOpen) setNewDealAddMode(false);
      clearNewDealPlaceResultMarker();
      clearNewDealPlaceSuggestions();
      if (state.parcelOverviewClickController) {
        cancelParcelOverviewClick();
        if (canSelectOverviewParcel()) setParcelBadge('Click a parcel');
      }
      if (state.parcelSelectedLayer) clearParcelSelection(true);
      if (marketSnapshotModeActive()) resetMarketSnapshotMode();
      closeMarketSnapshotModal();
    }
  });
  updateMarketSnapshotUI();
  updateStreetViewUI();
  document.getElementById('downloadSubmarketsKml')?.addEventListener('click', exportSubmarketOutlinesKml);
  document.getElementById('downloadSubmarketNumbersKml')?.addEventListener('click', exportSubmarketNumbersKml);
  document.getElementById('downloadBuildersKml')?.addEventListener('click', async () => { await exportBuilderSubdivisionsKml(); });
  document.getElementById('downloadNewDealsKml')?.addEventListener('click', exportNewDealsKml);
  document.getElementById('downloadColdDealsKml')?.addEventListener('click', exportColdDealsKml);
  document.getElementById('downloadDeadDealsKml')?.addEventListener('click', exportDeadDealsKml);
  document.getElementById('downloadGreenfolderedDealsKml')?.addEventListener('click', exportGreenfolderedDealsKml);
  document.getElementById('mapThemeSelect').addEventListener('change', e => {
    const theme = e.target.value;
    const homeSize = document.getElementById('toggleHomeSize');
    if (theme === 'home-size') {
      if (!homeSizeReady || !homeSize) {
        e.target.value = state.mapTheme;
        return;
      }
      homeSize.checked = true;
      homeSize.dispatchEvent(new Event('change'));
      return;
    }
    if (document.getElementById('toggleDemographics')) document.getElementById('toggleDemographics').checked = ['income','population'].includes(theme);
    if (state.parcelsEnabled) state.parcelReturnTheme = theme;
    state.returnTheme = theme;
    if (homeSize?.checked) {
      state.mapTheme = theme;
      homeSize.checked = false;
      homeSize.dispatchEvent(new Event('change'));
    } else setMapTheme(theme);
  });
  document.getElementById('basemapSelect').addEventListener('change', e => {
    Object.values(state.basemaps).forEach(l => state.map.removeLayer(l));
    state.basemaps[e.target.value].addTo(state.map);
    state.basemaps[e.target.value].bringToBack();
  });
  bindReferenceOverlayToggles();
}

// Keep the Home Viewer layer with the authenticated app so there is no separate
// script path or version to synchronize when deploying to GitHub Pages.
/* SCOPE: viewport-loaded, latest Zonda Market transaction per residential parcel in mapped Florida and Alabama submarkets. */
(() => {
  'use strict';
  const ROOT = 'data/home-size-zonda-before-2000';
  const MIN_ZOOM = 11;
  const NO_DATA_COLOR = '#9CA3AF';
  const SQFT_COLORS = [[220,38,38],[249,115,22],[250,204,21],[34,197,94],[37,99,235],[67,56,202],[168,85,247]];
  const PRICE_COLORS = ['#D7191C','#E85D04','#F48C06','#F6BD16','#F9E547','#A7C957','#55A630','#2A9D8F','#277DA1'];
  const PSF_COLORS = ['#DC2626','#F97316','#FACC15','#22C55E','#2563EB','#4338CA','#6D28D9','#A855F7'];
  const SQFT_STOPS = [1200,1500,1800,2100,2400,2700,3000];
  const HOME_COLOR_VIEWS = {
    sqft: {
      title: 'Living Area (sqft)',
      legend: SQFT_STOPS.map((sqft, index) => ({
        color: `rgb(${SQFT_COLORS[index].join(',')})`,
        label: index === 0 ? '1,200 or less' : index === SQFT_STOPS.length - 1 ? '3,000+' : sqft.toLocaleString('en-US')
      })),
      metric: row => Number(row[2])
    },
    price: {
      title: 'Sales Price',
      bins: [
        { min: 0, max: 100000, label: '< $100k' },
        { min: 100000, max: 200000, label: '$100k - $200k' },
        { min: 200000, max: 250000, label: '$200k - $250k' },
        { min: 250000, max: 300000, label: '$250k - $300k' },
        { min: 300000, max: 350000, label: '$300k - $350k' },
        { min: 350000, max: 450000, label: '$350k - $450k' },
        { min: 450000, max: 550000, label: '$450k - $550k' },
        { min: 550000, max: 750000, label: '$550k - $750k' },
        { min: 750000, max: Infinity, label: '$750k +' }
      ],
      colors: PRICE_COLORS,
      metric: row => Number(row[12])
    },
    psf: {
      title: '$/SF',
      bins: [
        { min: 0, max: 100, label: '$100' },
        { min: 100, max: 125, label: '$125' },
        { min: 125, max: 150, label: '$150' },
        { min: 150, max: 175, label: '$175' },
        { min: 175, max: 200, label: '$200' },
        { min: 200, max: 225, label: '$225' },
        { min: 225, max: 300, label: '$250' },
        { min: 300, max: Infinity, label: '$300+' }
      ],
      colors: PSF_COLORS,
      metric: row => Number(row[12]) / Number(row[2])
    }
  };

  function colorForSize(sqft) {
    const numericSqft = Number(sqft);
    if (!Number.isFinite(numericSqft) || numericSqft <= 0) return NO_DATA_COLOR;
    const stops = SQFT_STOPS;
    if (numericSqft <= stops[0]) return `rgb(${SQFT_COLORS[0].join(',')})`;
    if (numericSqft >= stops[stops.length - 1]) return `rgb(${SQFT_COLORS[SQFT_COLORS.length - 1].join(',')})`;
    let index = 0;
    while (index < stops.length - 1 && numericSqft > stops[index + 1]) index++;
    const proportion = (numericSqft - stops[index]) / (stops[index + 1] - stops[index]);
    const blended = SQFT_COLORS[index].map((channel, i) =>
      Math.round(channel + (SQFT_COLORS[index + 1][i] - channel) * proportion));
    return `rgb(${blended.join(',')})`;
  }

  function selectedHomeColorMode() {
    return document.querySelector('input[name="homeViewerColorMode"]:checked')?.value || 'sqft';
  }

  function homeMetricForRow(row, mode = selectedHomeColorMode()) {
    const metric = HOME_COLOR_VIEWS[mode]?.metric(row);
    return Number.isFinite(metric) && metric > 0 ? metric : null;
  }

  function colorForHomeRow(row, mode = selectedHomeColorMode()) {
    if (mode === 'sqft') return colorForSize(row[2]);
    const metric = homeMetricForRow(row, mode);
    if (metric === null) return NO_DATA_COLOR;
    const view = HOME_COLOR_VIEWS[mode];
    const index = view.bins.findIndex(bin => metric >= bin.min && metric < bin.max);
    return view.colors[index < 0 ? view.bins.length - 1 : index];
  }

  window.scopeHomeSizeLegendHtml = () => {
    const mode = selectedHomeColorMode();
    const view = HOME_COLOR_VIEWS[mode] || HOME_COLOR_VIEWS.sqft;
    const entries = mode === 'sqft'
      ? view.legend
      : view.bins.map((bin, index) => ({ label: bin.label, color: view.colors[index] }));
    const rows = entries.map(entry =>
      `<div class="legend-row"><i class="legend-swatch home-size-legend-swatch" aria-hidden="true" style="background:${entry.color}"></i><span>${entry.label}</span></div>`
    ).join('');
    return `<b>Home Viewer</b><div class="legend-subtitle">${view.title}</div>${rows}<div class="legend-row"><i class="legend-swatch home-size-legend-swatch" aria-hidden="true" style="background:${NO_DATA_COLOR}"></i><span>No data</span></div>`;
  };

  function refreshHomeSizeLegend() {
    const legend = document.querySelector('.legend.home-viewer-legend');
    if (legend) legend.innerHTML = window.scopeHomeSizeLegendHtml();
  }

  function fullAddressForHome(row) {
    const address = row[5];
    const city = row[6];
    const zip = String(row[7] || '').replace(/\.0$/, '');
    const stateCode = row[9];
    return [address, city, stateCode, zip].filter(Boolean).join(', ');
  }

  function homePopupValue(value) {
    return value === null || value === undefined || value === '' ? 'Not available' : value;
  }

  function formatHomeCurrency(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) return 'Not available';
    return `$${Math.round(amount).toLocaleString('en-US')}`;
  }

  function formatHomeNumber(value, decimals = 1) {
    if (value === null || value === undefined || value === '') return 'Not available';
    const amount = Number(value);
    if (!Number.isFinite(amount)) return String(value);
    return amount.toLocaleString('en-US', { maximumFractionDigits: decimals });
  }

  function formatHomePricePerSquareFoot(price, squareFeet) {
    const amount = Number(price);
    const area = Number(squareFeet);
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(area) || area <= 0) return 'Not available';
    return `$${(amount / area).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function formatSchool(name, grade) {
    const school = String(name || '').trim();
    if (!school) return 'Not available';
    const rating = Number(grade);
    return Number.isFinite(rating) && rating > 0 ? `${school} (${formatHomeNumber(rating, 1)})` : school;
  }

  function popupForHome(row, dot) {
    const [lat, lon, sqft, year] = row;
    const address = fullAddressForHome(row);
    const card = document.createElement('div');
    const fields = [
      ['Address', address || 'Not available'],
      ['Square Footage', formatHomeNumber(sqft, 0)],
      ['Last Sale Price', formatHomeCurrency(row[12])],
      ['$/SF', formatHomePricePerSquareFoot(row[12], sqft)],
      ['Last Sale Date', homePopupValue(row[11])],
      ['Year Built', homePopupValue(year)],
      ['Bed', formatHomeNumber(row[13], 1)],
      ['Bath', formatHomeNumber(row[14], 2)],
      ['Home Type', homePopupValue(row[10])],
      ['Subdivision', homePopupValue(row[15])],
      ['First Recorded Seller', homePopupValue(row[16])],
      ['Elementary', formatSchool(row[17], row[18])],
      ['Middle', formatSchool(row[19], row[20])],
      ['High', formatSchool(row[21], row[22])],
      ['Overall School Grade', row[23] === null || row[23] === undefined ? 'Not available' : formatHomeNumber(row[23], 1)]
    ];
    for (const [label, value] of fields) {
      const element = document.createElement('div');
      const heading = document.createElement('strong');
      heading.textContent = `${label}: `;
      element.append(heading, String(value));
      card.append(element);
    }
    const actions = document.createElement('div');
    actions.className = 'address-copy-actions home-size-popup-actions';
    const feedback = document.createElement('div');
    feedback.className = 'address-copy-status';
    feedback.setAttribute('role', 'status');

    function addAction(label, run) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'address-copy-btn';
      button.textContent = label;
      button.addEventListener('click', event => {
        L.DomEvent.stop(event);
        return run(button);
      });
      actions.append(button);
      return button;
    }
    function addCopy(label, value) {
      const button = addAction(label, async button => {
        button.disabled = true;
        try {
          await copyTextToClipboard(value);
          feedback.textContent = label === 'Copy Address' ? 'Address copied.' : 'Coordinates copied.';
        } catch (error) {
          feedback.textContent = 'Could not copy to clipboard. Try again.';
        } finally {
          button.disabled = false;
        }
      });
      if (!value) button.disabled = true;
    }
    addAction('Directions to', () => {
      startDirectionsFrom(dot.getLatLng(), address || 'Residential parcel');
      dot.closePopup();
    });
    addCopy('Copy Address', row[5] ? address : '');
    addCopy('Copy Coordinates', `${lat.toFixed(6)}, ${lon.toFixed(6)}`);
    card.append(actions, feedback);
    return card;
  }

  window.initializeScopeHomeSize = map => {
    const toggle = document.getElementById('toggleHomeSize');
    if (!toggle || !map) return false;
    const details = document.getElementById('homeSizeDetails');
    const includeTownhomeCondo = document.getElementById('includeHomeSizeTownhomeCondo');
    const townhomeCondoOnly = document.getElementById('onlyHomeSizeTownhomeCondo');
    const status = document.getElementById('homeSizeStatus');
    const productAnalysisSection = document.getElementById('homeProductAnalysisSection');
    const productAnalysisToggle = document.getElementById('homeProductAnalysisToggle');
    const productAnalysisTools = document.getElementById('homeProductAnalysisTools');
    if (!details || !includeTownhomeCondo || !status || !productAnalysisSection || !productAnalysisToggle || !productAnalysisTools) return false;
    const rangeInputs = key => Array.from(details.querySelectorAll(`[data-home-${key}]`), input => ({
      input, min: Number(input.dataset[key === 'year' ? 'homeYear' : 'homeSqft']),
      max: Number(input.dataset.homeRangeMax ?? Infinity)
    })).sort((a, b) => b.min - a.min);
    const years = rangeInputs('year');
    const sizes = rangeInputs('sqft');
    const filterToggleButtons = Array.from(details.querySelectorAll('[data-home-filter-toggle]'));
    function syncFilterToggleButtons() {
      for (const button of filterToggleButtons) {
        const ranges = button.dataset.homeFilterToggle === 'year' ? years : sizes;
        const allSelected = ranges.length > 0 && ranges.every(range => range.input.checked);
        const action = allSelected ? 'Deselect' : 'Select';
        const filterName = button.dataset.homeFilterToggle === 'year' ? 'Year Built' : 'Square Footage';
        button.textContent = `${action} All`;
        button.setAttribute('aria-label', `${action} all ${filterName} options`);
      }
    }
    function inCheckedRange(value, ranges) {
      if (!ranges.length) return true;
      const range = ranges.find(range => value >= range.min);
      return range?.input.checked === true && value <= range.max;
    }
    map.createPane('scopeHomeSizePane').style.zIndex = 425;
    const renderer = L.canvas({ pane: 'scopeHomeSizePane' });
    const circles = L.layerGroup();
    const tiles = new Map();
    let manifestRequest, activeRequest, timer, version = 0;
    let currentlyVisibleRows = [];
    let analysisShape = null;
    let analysisShapeType = null;
    let polygonPoints = [];
    let shapeLayer = null;
    let shapeTooltip = null;
    let circleCenterHandle = null;
    let circleRadiusHandle = null;
    let polygonVertexHandles = [];
    let polygonPreviewHandles = [];
    let polygonMoveHandle = null;
    let drawMode = null;
    let savedMapInteractionState = null;
    let circleStartLatLng = null;
    let polygonPreviewLayer = null;
    let analysisRefreshFrame = 0;
    const productAnalysisStatus = document.getElementById('homeProductAnalysisStatus');
    const finishPolygonButton = document.getElementById('homeProductFinishPolygon');
    const cancelShapeButton = document.getElementById('homeProductCancelShape');
    const analyzeProductsButton = document.getElementById('homeProductAnalyze');
    const analysisModal = document.getElementById('homeProductAnalysisModal');
    const analysisSummary = document.getElementById('homeProductAnalysisSummary');
    const analysisResults = document.getElementById('homeProductAnalysisResults');

    async function readJson(file, signal) {
      const response = await fetch(`${ROOT}/${file}.json`, { signal });
      if (!response.ok) throw new Error(`Home Viewer data: HTTP ${response.status}`);
      return response.json();
    }

    function manifest() {
      if (!manifestRequest) {
        manifestRequest = readJson('index').catch(error => {
          manifestRequest = null;
          throw error;
        });
      }
      return manifestRequest;
    }

    function gridKeys(bounds, index) {
      const loX = Math.max(index.extent[0], Math.floor(bounds.getWest() * index.factor));
      const hiX = Math.min(index.extent[2], Math.floor(bounds.getEast() * index.factor));
      const loY = Math.max(index.extent[1], Math.floor(bounds.getSouth() * index.factor));
      const hiY = Math.min(index.extent[3], Math.floor(bounds.getNorth() * index.factor));
      const keys = [];
      for (let x = loX; x <= hiX; x++) {
        for (let y = loY; y <= hiY; y++) {
          const key = `${x}_${y}`;
          if (Object.hasOwn(index.tiles, key)) keys.push(key);
        }
      }
      return keys;
    }

    async function loadTile(key, signal) {
      if (tiles.has(key)) {
        const tile = tiles.get(key);
        tiles.delete(key);
        tiles.set(key, tile);
        return tile;
      }
      const tile = await readJson(key, signal);
      tiles.set(key, tile);
      if (tiles.size > 100) tiles.delete(tiles.keys().next().value);
      return tile;
    }

    function updateProductAnalysisControls() {
      if (finishPolygonButton) finishPolygonButton.hidden = drawMode !== 'polygon';
      if (cancelShapeButton) cancelShapeButton.hidden = !drawMode && !analysisShape;
      if (analyzeProductsButton) analyzeProductsButton.disabled = !analysisShape || !!drawMode;
    }

    function setAnalysisStatus(message) {
      if (productAnalysisStatus) productAnalysisStatus.textContent = message;
    }

    function distanceLabel(meters) {
      if (meters >= 1609.344) return `${(meters / 1609.344).toFixed(2)} mi`;
      if (meters >= 1000) return `${(meters / 1000).toFixed(2)} km`;
      return `${Math.round(meters)} m`;
    }

    function polygonAreaSquareMeters(points) {
      if (points.length < 3) return 0;
      const earthRadius = 6371008.8;
      const meanLat = points.reduce((sum, point) => sum + point.lat, 0) / points.length * Math.PI / 180;
      let area = 0;
      for (let i = 0; i < points.length; i++) {
        const a = points[i], b = points[(i + 1) % points.length];
        const x1 = a.lng * Math.PI / 180 * earthRadius * Math.cos(meanLat);
        const y1 = a.lat * Math.PI / 180 * earthRadius;
        const x2 = b.lng * Math.PI / 180 * earthRadius * Math.cos(meanLat);
        const y2 = b.lat * Math.PI / 180 * earthRadius;
        area += x1 * y2 - x2 * y1;
      }
      return Math.abs(area / 2);
    }

    function areaLabel(squareMeters) {
      const acres = squareMeters / 4046.8564224;
      return acres >= 640 ? `${(acres / 640).toFixed(2)} sq mi` : `${acres.toFixed(2)} acres`;
    }

    function radiusMiles(meters) {
      return (Number(meters) / 1609.344).toFixed(2);
    }

    function updateShapeMeasurement() {
      if (!shapeTooltip || !shapeLayer) return;
      if (analysisShapeType === 'circle' || drawMode === 'circle') {
        const radius = shapeLayer.getRadius();
        shapeTooltip.setContent(`Radius: ${radiusMiles(radius)} mi · Area: ${areaLabel(Math.PI * radius * radius)}`);
      } else if (analysisShapeType === 'polygon') {
        const area = polygonAreaSquareMeters(polygonPoints);
        shapeTooltip.setContent(`${polygonPoints.length} points · Area: ${areaLabel(area)}`);
      }
    }

    function setMapDrawingInteractions(enabled) {
      if (enabled) {
        if (!savedMapInteractionState) return;
        for (const key of ['dragging', 'scrollWheelZoom', 'doubleClickZoom', 'touchZoom', 'boxZoom', 'keyboard']) {
          const handler = map[key];
          if (!handler) continue;
          if (savedMapInteractionState[key]) handler.enable(); else handler.disable();
        }
        savedMapInteractionState = null;
        map.getContainer().style.cursor = '';
        return;
      }
      if (!savedMapInteractionState) {
        savedMapInteractionState = {};
        for (const key of ['dragging', 'scrollWheelZoom', 'doubleClickZoom', 'touchZoom', 'boxZoom', 'keyboard']) {
          savedMapInteractionState[key] = !!map[key]?.enabled?.();
        }
      }
      for (const key of ['dragging', 'scrollWheelZoom', 'doubleClickZoom', 'touchZoom', 'boxZoom', 'keyboard']) {
        map[key]?.disable?.();
      }
      map.getContainer().style.cursor = 'crosshair';
    }

    function removeEditHandles() {
      [circleCenterHandle, circleRadiusHandle, polygonMoveHandle, ...polygonVertexHandles].forEach(handle => {
        if (handle && map.hasLayer(handle)) map.removeLayer(handle);
      });
      circleCenterHandle = null;
      circleRadiusHandle = null;
      polygonMoveHandle = null;
      polygonVertexHandles = [];
    }

    function removePolygonPreviewHandles() {
      polygonPreviewHandles.forEach(handle => {
        if (handle && map.hasLayer(handle)) map.removeLayer(handle);
      });
      polygonPreviewHandles = [];
    }

    function clearAnalysisShape() {
      removeEditHandles();
      removePolygonPreviewHandles();
      if (shapeLayer && map.hasLayer(shapeLayer)) map.removeLayer(shapeLayer);
      if (polygonPreviewLayer && map.hasLayer(polygonPreviewLayer)) map.removeLayer(polygonPreviewLayer);
      shapeLayer = null;
      shapeTooltip = null;
      analysisShape = null;
      analysisShapeType = null;
      polygonPoints = [];
      currentlyVisibleRows = currentlyVisibleRows || [];
      updateProductAnalysisControls();
    }

    function restoreDrawingMode() {
      map.off('mousedown', onCircleMouseDown);
      document.removeEventListener('pointermove', onCirclePointerMove, true);
      document.removeEventListener('pointerup', onCirclePointerUp, true);
      document.removeEventListener('pointercancel', onCirclePointerUp, true);
      map.off('click', onPolygonMapClick);
      map.off('dblclick', onPolygonDoubleClick);
      setMapDrawingInteractions(true);
      drawMode = null;
      circleStartLatLng = null;
    }

    function divIcon(className) {
      return L.divIcon({className, iconSize: [16, 16], iconAnchor: [8, 8], html: ''});
    }

    function circleRadiusHandleLatLng(center, radius) {
      return L.latLng(center.lat + (radius / 6371008.8) * (180 / Math.PI), center.lng);
    }

    function refreshCircleMeasure() {
      if (!shapeLayer) return;
      updateShapeMeasurement();
      if (circleCenterHandle) circleCenterHandle.setLatLng(shapeLayer.getLatLng());
      if (circleRadiusHandle) circleRadiusHandle.setLatLng(circleRadiusHandleLatLng(shapeLayer.getLatLng(), shapeLayer.getRadius()));
      if (circleRadiusHandle && circleRadiusHandle.getTooltip()) {
        circleRadiusHandle.setTooltipContent(`Radius: ${radiusMiles(shapeLayer.getRadius())} mi`);
      }
    }

    function addCircleEditHandles() {
      const center = shapeLayer.getLatLng();
      circleCenterHandle = L.marker(center, {draggable: true, keyboard: false, icon: divIcon('home-analysis-center-handle'), zIndexOffset: 1200}).addTo(map);
      circleRadiusHandle = L.marker(circleRadiusHandleLatLng(center, shapeLayer.getRadius()), {draggable: true, keyboard: false, icon: divIcon('home-analysis-radius-handle'), zIndexOffset: 1300}).addTo(map);
      circleCenterHandle.on('drag', () => {
        shapeLayer.setLatLng(circleCenterHandle.getLatLng());
        refreshCircleMeasure();
        scheduleProductAnalysisRefresh();
      });
      circleRadiusHandle.on('drag', () => {
        const radius = circleCenterHandle.getLatLng().distanceTo(circleRadiusHandle.getLatLng());
        shapeLayer.setRadius(Math.max(10, radius));
        refreshCircleMeasure();
        scheduleProductAnalysisRefresh();
      });
      refreshCircleMeasure();
    }

    function polygonCentroid(points) {
      const sum = points.reduce((acc, p) => ({lat: acc.lat + p.lat, lng: acc.lng + p.lng}), {lat: 0, lng: 0});
      return L.latLng(sum.lat / points.length, sum.lng / points.length);
    }

    function syncPolygonGeometry() {
      if (shapeLayer) shapeLayer.setLatLngs([polygonPoints]);
      polygonVertexHandles.forEach((handle, i) => handle.setLatLng(polygonPoints[i]));
      if (polygonMoveHandle && polygonPoints.length >= 3) polygonMoveHandle.setLatLng(polygonCentroid(polygonPoints));
      updateShapeMeasurement();
      scheduleProductAnalysisRefresh();
    }

    function addPolygonEditHandles() {
      polygonVertexHandles = polygonPoints.map((latlng, index) => {
        const handle = L.marker(latlng, {draggable: true, keyboard: false, icon: divIcon('home-analysis-vertex-handle'), zIndexOffset: 1300}).addTo(map);
        handle.on('drag', () => {
          polygonPoints[index] = handle.getLatLng();
          syncPolygonGeometry();
        });
        return handle;
      });
      polygonMoveHandle = L.marker(polygonCentroid(polygonPoints), {draggable: true, keyboard: false, icon: divIcon('home-analysis-center-handle'), zIndexOffset: 1200}).addTo(map);
      let originalPoints = null;
      let originalCenter = null;
      polygonMoveHandle.on('dragstart', () => {
        originalPoints = polygonPoints.map(point => L.latLng(point.lat, point.lng));
        originalCenter = polygonMoveHandle.getLatLng();
      });
      polygonMoveHandle.on('drag', () => {
        if (!originalPoints || !originalCenter) return;
        const center = polygonMoveHandle.getLatLng();
        const deltaLat = center.lat - originalCenter.lat;
        const deltaLng = center.lng - originalCenter.lng;
        polygonPoints = originalPoints.map(point => L.latLng(point.lat + deltaLat, point.lng + deltaLng));
        syncPolygonGeometry();
      });
      polygonMoveHandle.on('dragend', () => { originalPoints = null; originalCenter = null; });
    }

    function finishCircleDrawing() {
      if (drawMode !== 'circle' || !shapeLayer) return;
      restoreDrawingMode();
      analysisShapeType = 'circle';
      analysisShape = shapeLayer;
      shapeLayer.bindTooltip('', {permanent: true, direction: 'center', className: 'home-analysis-measure'}).openTooltip();
      shapeTooltip = shapeLayer.getTooltip();
      addCircleEditHandles();
      updateProductAnalysisControls();
      setAnalysisStatus('Circle ready. Drag the center to move it or the blue handle to resize it.');
    }

    function onCircleMouseDown(event) {
      if (drawMode !== 'circle' || !event.latlng) return;
      if (event.originalEvent && event.originalEvent.button !== undefined && event.originalEvent.button !== 0) return;
      if (event.originalEvent) event.originalEvent.preventDefault();
      if (shapeLayer && map.hasLayer(shapeLayer)) map.removeLayer(shapeLayer);
      circleStartLatLng = event.latlng;
      shapeLayer = L.circle(circleStartLatLng, {radius: 1, color: '#005daa', weight: 2, fillColor: '#005daa', fillOpacity: 0.10, pane: 'scopeHomeAnalysisPane', interactive: false}).addTo(map);
      shapeLayer.bindTooltip('Radius: 0.00 mi', {permanent: true, direction: 'center', className: 'home-analysis-measure'}).openTooltip();
      shapeTooltip = shapeLayer.getTooltip();
      document.addEventListener('pointermove', onCirclePointerMove, true);
      document.addEventListener('pointerup', onCirclePointerUp, true);
      document.addEventListener('pointercancel', onCirclePointerUp, true);
    }

    function onCirclePointerMove(event) {
      if (drawMode !== 'circle' || !shapeLayer || !circleStartLatLng) return;
      const current = map.mouseEventToLatLng(event);
      const radius = Math.max(1, circleStartLatLng.distanceTo(current));
      shapeLayer.setRadius(radius);
      updateShapeMeasurement();
      event.preventDefault();
    }

    function onCirclePointerUp(event) {
      if (drawMode !== 'circle' || !shapeLayer) return;
      event?.preventDefault?.();
      if (shapeLayer.getRadius() < 15) {
        if (map.hasLayer(shapeLayer)) map.removeLayer(shapeLayer);
        shapeLayer = null;
        shapeTooltip = null;
        document.removeEventListener('pointermove', onCirclePointerMove, true);
        document.removeEventListener('pointerup', onCirclePointerUp, true);
        document.removeEventListener('pointercancel', onCirclePointerUp, true);
        setAnalysisStatus('Drag farther on the map to set a measurable circle radius.');
        return;
      }
      finishCircleDrawing();
    }

    function beginPolygonDrawing() {
      clearAnalysisShape();
      drawMode = 'polygon';
      polygonPoints = [];
      setMapDrawingInteractions(false);
      map.on('click', onPolygonMapClick);
      map.on('dblclick', onPolygonDoubleClick);
      updateProductAnalysisControls();
      setAnalysisStatus('Click map points to outline the polygon, then choose Finish Polygon.');
    }

    function onPolygonMapClick(event) {
      if (drawMode !== 'polygon' || !event.latlng) return;
      if (event.originalEvent) L.DomEvent.stop(event.originalEvent);
      map.closePopup();

      // Clicking close to the first vertex after placing three points closes the polygon.
      // Use screen pixels so the hit target feels consistent at different zoom levels.
      if (polygonPoints.length >= 3) {
        const clickPoint = map.latLngToLayerPoint(event.latlng);
        const firstPoint = map.latLngToLayerPoint(polygonPoints[0]);
        if (clickPoint.distanceTo(firstPoint) <= 16) {
          finishPolygonDrawing();
          return;
        }
      }

      polygonPoints.push(event.latlng);
      // Show each point immediately using the same icon class/size as the finished,
      // draggable polygon vertices. Preview handles are non-interactive so map clicks
      // still reach this handler, and remain fixed until the polygon is completed.
      polygonPreviewHandles.push(L.marker(event.latlng, {
        draggable: false,
        keyboard: false,
        interactive: false,
        icon: divIcon('home-analysis-vertex-handle'),
        zIndexOffset: 1300
      }).addTo(map));

      if (polygonPreviewLayer && map.hasLayer(polygonPreviewLayer)) map.removeLayer(polygonPreviewLayer);
      if (polygonPoints.length >= 3) {
        polygonPreviewLayer = L.polygon(polygonPoints, {color: '#005daa', weight: 2, fillColor: '#005daa', fillOpacity: 0.08, pane: 'scopeHomeAnalysisPane', interactive: false}).addTo(map);
      } else {
        polygonPreviewLayer = L.polyline(polygonPoints, {color: '#005daa', weight: 2, pane: 'scopeHomeAnalysisPane', interactive: false}).addTo(map);
      }
      setAnalysisStatus(`${polygonPoints.length} polygon point${polygonPoints.length === 1 ? '' : 's'} added. ${polygonPoints.length >= 3 ? 'Click the first point or choose Finish Polygon.' : 'Add at least 3 points.'}`);
    }

    function onPolygonDoubleClick(event) {
      if (drawMode !== 'polygon') return;
      if (event.originalEvent) L.DomEvent.stop(event.originalEvent);
      if (polygonPoints.length >= 3) finishPolygonDrawing();
    }

    function finishPolygonDrawing() {
      if (drawMode !== 'polygon') return;
      if (polygonPoints.length < 3) {
        setAnalysisStatus('Add at least 3 points to complete a polygon.');
        return;
      }
      restoreDrawingMode();
      if (polygonPreviewLayer && map.hasLayer(polygonPreviewLayer)) map.removeLayer(polygonPreviewLayer);
      polygonPreviewLayer = null;
      removePolygonPreviewHandles();
      shapeLayer = L.polygon(polygonPoints, {color: '#005daa', weight: 2, fillColor: '#005daa', fillOpacity: 0.10, pane: 'scopeHomeAnalysisPane', interactive: false}).addTo(map);
      analysisShapeType = 'polygon';
      analysisShape = shapeLayer;
      shapeLayer.bindTooltip('', {permanent: true, direction: 'center', className: 'home-analysis-measure'}).openTooltip();
      shapeTooltip = shapeLayer.getTooltip();
      updateShapeMeasurement();
      addPolygonEditHandles();
      updateProductAnalysisControls();
      setAnalysisStatus('Polygon ready. Drag its center to move it or drag any vertex to reshape it.');
    }

    function beginCircleDrawing() {
      clearAnalysisShape();
      drawMode = 'circle';
      setMapDrawingInteractions(false);
      map.on('mousedown', onCircleMouseDown);
      updateProductAnalysisControls();
      setAnalysisStatus('Click and drag on the map to set the circle center and radius.');
    }

    function cancelProductShape() {
      if (drawMode) restoreDrawingMode();
      clearAnalysisShape();
      setAnalysisStatus('Shape cleared. Choose a circle or polygon to begin.');
    }

    window.scopeCloseHomeProductAnalysis = () => {
      if (drawMode || analysisShape) cancelProductShape();
      closeAnalysisModal();
    };

    function pointInPolygon(lat, lng, points) {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const yi = points[i].lat, xi = points[i].lng;
        const yj = points[j].lat, xj = points[j].lng;
        const intersects = ((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / ((yj - yi) || Number.EPSILON) + xi);
        if (intersects) inside = !inside;
      }
      return inside;
    }

    function rowInsideAnalysisShape(row) {
      const latlng = L.latLng(Number(row[0]), Number(row[1]));
      if (analysisShapeType === 'circle' && shapeLayer) return shapeLayer.getLatLng().distanceTo(latlng) <= shapeLayer.getRadius();
      if (analysisShapeType === 'polygon' && polygonPoints.length >= 3) return pointInPolygon(latlng.lat, latlng.lng, polygonPoints);
      return false;
    }

    function appendAnalysisChart(parent, title, entries, subtitle = '', totalCount = null) {
      const card = document.createElement('section');
      card.className = 'home-analysis-card';
      const heading = document.createElement('h3');
      heading.textContent = title;
      card.append(heading);
      if (subtitle) {
        const note = document.createElement('div');
        note.className = 'home-analysis-subtitle';
        note.textContent = subtitle;
        card.append(note);
      }
      if (!entries.length) {
        const empty = document.createElement('div');
        empty.className = 'home-analysis-empty';
        empty.textContent = 'No records in this shape.';
        card.append(empty);
        parent.append(card);
        return;
      }
      const denominator = Math.max(1, Number(totalCount) || entries.reduce((sum, entry) => sum + entry.count, 0));
      for (const entry of entries) {
        const row = document.createElement('div');
        row.className = 'home-analysis-row';
        const label = document.createElement('span');
        label.className = 'home-analysis-label';
        label.textContent = entry.label;
        label.title = entry.label;
        const track = document.createElement('span');
        track.className = 'home-analysis-track';
        const fill = document.createElement('span');
        fill.className = 'home-analysis-fill';
        const share = entry.count / denominator * 100;
        fill.style.width = `${entry.count ? Math.max(1, share) : 0}%`;
        track.append(fill);
        const count = document.createElement('span');
        count.className = 'home-analysis-count';
        count.textContent = `${entry.count.toLocaleString()} (${Math.round(share)}%)`;
        row.append(label, track, count);
        card.append(row);
      }
      parent.append(card);
    }

    function scheduleProductAnalysisRefresh() {
      if (!analysisModal || analysisModal.hidden || !analysisShape || drawMode) return;
      if (analysisRefreshFrame) cancelAnimationFrame(analysisRefreshFrame);
      analysisRefreshFrame = requestAnimationFrame(() => {
        analysisRefreshFrame = 0;
        if (!analysisModal.hidden && analysisShape && !drawMode) analyzeProducts();
      });
    }

    function analyzeProducts() {
      if (!analysisShape || !analysisShapeType) return;
      const selectedRows = currentlyVisibleRows.filter(rowInsideAnalysisShape);
      if (!selectedRows.length) {
        setAnalysisStatus('No currently displayed homes fall inside the selected shape. Adjust the Home Viewer filters or widen the shape.');
      }
      const sqftBins = [
        {min:0,max:1201,label:'1,200 or less'}, {min:1201,max:1501,label:'1,201–1,500'}, {min:1501,max:1801,label:'1,501–1,800'},
        {min:1801,max:2101,label:'1,801–2,100'}, {min:2101,max:2401,label:'2,101–2,400'}, {min:2401,max:2701,label:'2,401–2,700'},
        {min:2701,max:3001,label:'2,701–3,000'}, {min:3001,max:3501,label:'3,001–3,500'}, {min:3501,max:4001,label:'3,501–4,000'},
        {min:4001,max:5001,label:'4,001–5,000'}, {min:5001,max:Infinity,label:'5,001+'}
      ];
      const priceBins = HOME_COLOR_VIEWS.price.bins;
      const countBins = (values, bins, missingLabel='No data') => {
        const counts = bins.map(bin => ({label:bin.label,count:0}));
        let missing=0;
        for (const value of values) {
          const number=Number(value);
          if (!Number.isFinite(number) || number<=0) { missing++; continue; }
          const index=bins.findIndex(bin=>number>=bin.min && number<bin.max);
          counts[index<0?counts.length-1:index].count++;
        }
        if (missing) counts.push({label:missingLabel,count:missing});
        return counts.filter(item=>item.count>0);
      };
      const result=analysisResults;
      result.replaceChildren();
      appendAnalysisChart(result,'Square Footage',countBins(selectedRows.map(row=>row[2]),sqftBins),'',selectedRows.length);
      appendAnalysisChart(result,'Sales Price',countBins(selectedRows.map(row=>row[12]),priceBins),'',selectedRows.length);
      const summarizeCounts=(values,precision)=>{
        const counts=new Map();let missing=0;
        for(const value of values){
          const number=Number(value);
          if(!Number.isFinite(number)||number<=0){missing++;continue;}
          const key=number.toLocaleString('en-US',{maximumFractionDigits:precision});
          counts.set(key,(counts.get(key)||0)+1);
        }
        const output=Array.from(counts,([label,count])=>({label,count})).sort((a,b)=>Number(a.label.replace(/,/g,''))-Number(b.label.replace(/,/g,'')));
        if(missing)output.push({label:'No data',count:missing});
        return output;
      };
      const bedBathCounts = new Map();
      let missingBedBath = 0;
      for (const row of selectedRows) {
        const beds = Number(row[13]);
        const baths = Number(row[14]);
        if (!Number.isFinite(beds) || beds <= 0 || !Number.isFinite(baths) || baths <= 0) {
          missingBedBath++;
          continue;
        }
        const bedLabel = beds.toLocaleString('en-US', {maximumFractionDigits: 1});
        const bathLabel = baths.toLocaleString('en-US', {maximumFractionDigits: 2});
        const label = `${bedLabel} / ${bathLabel}`;
        bedBathCounts.set(label, (bedBathCounts.get(label) || 0) + 1);
      }
      const rankedBedBath = Array.from(bedBathCounts, ([label, count]) => ({label, count}))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
      const bedBathEntries = rankedBedBath.slice(0, 8);
      const otherBedBathCount = rankedBedBath.slice(8).reduce((sum, entry) => sum + entry.count, 0);
      if (otherBedBathCount) bedBathEntries.push({label: 'Others', count: otherBedBathCount});
      if (missingBedBath) bedBathEntries.push({label: 'No Data', count: missingBedBath});
      appendAnalysisChart(result, 'Bed / Bath', bedBathEntries, '', selectedRows.length);
      const sellers=new Map();let missingSellers=0;
      for(const row of selectedRows){const name=String(row[16]||'').trim();if(!name){missingSellers++;continue;}sellers.set(name,(sellers.get(name)||0)+1);}
      const topSellers=Array.from(sellers,([label,count])=>({label,count})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label)).slice(0,5);
      appendAnalysisChart(result,'Top 5 Sellers',topSellers, missingSellers ? `${missingSellers.toLocaleString()} homes have no seller name` : '', selectedRows.length);
      const shapeLabel=analysisShapeType==='circle'?'Circle':'Polygon';
      analysisSummary.textContent=`${selectedRows.length.toLocaleString()} currently displayed home${selectedRows.length===1?'':'s'} inside ${shapeLabel.toLowerCase()} · active Year Built, Square Footage, and home-type filters applied.`;
      analysisModal.hidden=false;
      document.body.classList.add('home-product-analysis-open');
      updateProductAnalysisControls();
    }

    function closeAnalysisModal() {
      if (analysisModal) analysisModal.hidden=true;
      document.body.classList.remove('home-product-analysis-open');
    }

    map.createPane('scopeHomeAnalysisPane');
    map.getPane('scopeHomeAnalysisPane').style.zIndex = 630;
    map.getPane('scopeHomeAnalysisPane').style.pointerEvents = 'none';

    document.getElementById('homeProductDrawCircle')?.addEventListener('click', beginCircleDrawing);
    document.getElementById('homeProductDrawPolygon')?.addEventListener('click', beginPolygonDrawing);
    finishPolygonButton?.addEventListener('click', finishPolygonDrawing);
    cancelShapeButton?.addEventListener('click', cancelProductShape);
    analyzeProductsButton?.addEventListener('click', analyzeProducts);
    analysisModal?.querySelectorAll('[data-home-analysis-close]').forEach(element => element.addEventListener('click', closeAnalysisModal));
    document.addEventListener('keydown', event => { if (event.key==='Escape' && analysisModal && !analysisModal.hidden) closeAnalysisModal(); });

    function refresh() {
      clearTimeout(timer);
      activeRequest?.abort();
      const job = ++version;
      currentlyVisibleRows = [];
      if (analysisModal && !analysisModal.hidden && analysisShape && analysisSummary) {
        analysisSummary.textContent = 'Updating analysis to match the current Home Viewer filters…';
      }
      details.hidden = !toggle.checked;
      if (!toggle.checked || map.getZoom() < MIN_ZOOM) {
        circles.clearLayers();
        map.removeLayer(circles);
        map.removeLayer(renderer);
        status.textContent = toggle.checked ? 'Zoom in to see individual homes.' : '';
        if (analysisModal && !analysisModal.hidden && analysisShape) analyzeProducts();
        return;
      }
      if ([years, sizes].some(ranges => ranges.length && !ranges.some(({ input }) => input.checked))) {
        circles.clearLayers();
        status.textContent = 'Select at least one year and square-footage range.';
        if (analysisModal && !analysisModal.hidden && analysisShape) analyzeProducts();
        return;
      }
      const controller = new AbortController();
      activeRequest = controller;
      timer = setTimeout(async () => {
        const bounds = map.getBounds();
        try {
          status.textContent = 'Loading homes…';
          const index = await manifest();
          if (job !== version) return;
          const results = await Promise.allSettled(gridKeys(bounds, index).map(key => loadTile(key, controller.signal)));
          if (job !== version) return;
          circles.clearLayers();
          if (!map.hasLayer(circles)) circles.addTo(map);
          let count = 0, failed = 0;
          for (const result of results) {
            if (result.status !== 'fulfilled') { failed++; continue; }
            for (const row of result.value) {
              const [lat, lon, sqft, year, isTownhomeOrCondo] = row;
              if (townhomeCondoOnly?.checked ? !isTownhomeOrCondo : isTownhomeOrCondo && !includeTownhomeCondo.checked) continue;
              const hasSquareFootage = sqft !== null && sqft !== undefined && Number.isFinite(Number(sqft)) && Number(sqft) > 0;
              if (!inCheckedRange(year, years) || (hasSquareFootage && !inCheckedRange(sqft, sizes)) || !bounds.contains([lat, lon])) continue;
              const dot = L.circleMarker([lat, lon], {
                renderer, radius: map.getZoom() >= 17 ? 5 : 4, bubblingMouseEvents: false,
                color: '#172033', weight: 0.8, fillColor: colorForHomeRow(row), fillOpacity: 0.92
              });
              dot.bindPopup(() => popupForHome(row, dot), {
                autoPan: true,
                autoPanPadding: [24, 24],
                className: 'home-size-popup',
                minWidth: Math.min(420, Math.max(0, map.getSize().x - 60)),
                maxWidth: Math.max(280, Math.min(520, map.getSize().x - 60))
              });
              dot.on('click', event => {
                if (!state.directions.active) return;
                L.DomEvent.stopPropagation(event);
                dot.closePopup();
                handleDirectionsPoint(dot.getLatLng(), fullAddressForHome(row) || 'Residential parcel');
              });
              circles.addLayer(dot);
              currentlyVisibleRows.push(row);
              count++;
            }
          }
          status.textContent = failed
            ? `${count.toLocaleString()} shown • some data unavailable`
            : count ? `${count.toLocaleString()} homes in view` : 'No matching homes in view.';
          if (analysisModal && !analysisModal.hidden && analysisShape) analyzeProducts();
        } catch (error) {
          if (job !== version) return;
          circles.clearLayers();
          status.textContent = 'Data unavailable. Toggle off and on to retry.';
          console.warn('Home Viewer layer unavailable', error);
        }
      }, 130);
    }
    toggle.addEventListener('change', () => {
      if (productAnalysisSection) productAnalysisSection.hidden = !toggle.checked;
      if (!toggle.checked) {
        productAnalysisToggle.checked = false;
        if (drawMode || analysisShape) cancelProductShape();
        closeAnalysisModal();
      }
      refresh();
    });
    if (productAnalysisSection) productAnalysisSection.hidden = !toggle.checked;
    productAnalysisToggle.addEventListener('change', () => {
      if (productAnalysisToggle.checked) {
        setAnalysisStatus('');
      } else {
        if (drawMode || analysisShape) cancelProductShape();
        closeAnalysisModal();
        setAnalysisStatus('Product Analysis is off. Click the button to show the analysis options.');
      }
    });

    details.addEventListener('click', event => {
      const button = event.target.closest('[data-home-filter-toggle]');
      if (!button || !details.contains(button)) return;
      const ranges = button.dataset.homeFilterToggle === 'year' ? years : sizes;
      if (!ranges.length) return;
      const shouldSelectAll = !ranges.every(range => range.input.checked);
      ranges.forEach(range => { range.input.checked = shouldSelectAll; });
      syncFilterToggleButtons();
      refresh();
    });
    details.addEventListener('change', event => {
      if (event.target === includeTownhomeCondo && includeTownhomeCondo.checked && townhomeCondoOnly) townhomeCondoOnly.checked = false;
      if (event.target === townhomeCondoOnly && townhomeCondoOnly.checked) includeTownhomeCondo.checked = false;
      if (event.target.matches('[name="homeViewerColorMode"]')) refreshHomeSizeLegend();
      syncFilterToggleButtons();
      refresh();
    });
    syncFilterToggleButtons();
    map.on('moveend', () => { if (toggle.checked) refresh(); });
    refresh();
    return true;
  };
})();

initMap();
bindUI();
initializeOptionalHomeSize();
if (activeMapTheme() === 'home-size') applyMapTheme();
loadData()
  .then(() => {
    // Load school data in the background so sidebar ratings are available
    // without turning on the Schools map layer or School Rating map theme.
    loadSchools(false).catch(err => {
      console.error('Background school data load failed', err);
      document.getElementById('schoolCountBadge').textContent = 'Unavailable';
    });
    loadBuilders(false).catch(err => {
      console.error('Background builder data load failed', err);
      const badge = document.getElementById('builderCountBadge');
      if (badge) badge.textContent = 'Unavailable';
    });
    // Warm ACS aggregate household income in the background. The official B19025 table is
    // processed once for Alabama/Florida block groups, then cached locally for 30 days.
    setTimeout(() => {
      ensureAcsMeanIncomeLoaded().catch(err => console.warn('Background ACS Mean Income preload failed', err));
    }, 500);

    // Warm the two large OSM layers after the core Atlas is interactive. Processed features
    // are persisted for 30 days, so later visits normally avoid the Overpass round-trip entirely.
    setTimeout(() => {
      loadPOIs(false).catch(err => {
        console.warn('Background Retail & Dining preload failed', err);
        const badge = document.getElementById('retailCountBadge');
        if (badge) badge.textContent = 'Load Layer';
      });
      loadLifestyle(false).catch(err => {
        console.warn('Background Lifestyle & Amenities preload failed', err);
        const badge = document.getElementById('lifestyleCountBadge');
        if (badge) badge.textContent = 'Load Layer';
      });
    }, 1200);
  })
  .catch(err => {
    console.error(err);
    document.getElementById('statusText').textContent = 'Error loading SCOPE data: ' + (err && err.message ? err.message : err);
  });
