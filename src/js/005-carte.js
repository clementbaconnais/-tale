/* ---------- Carte ---------- */
const map=L.map('map',{zoomControl:true,worldCopyJump:true,rotate:true,rotateControl:false,touchRotate:false,shiftKeyRotate:false,bearing:0}).setView([49.6,-1.6],7);
window.__etale={map};
const SHOMW=(l,max,o={})=>L.tileLayer(`https://services.data.shom.fr/INSPIRE/wmts?service=WMTS&request=GetTile&version=1.0.0&layer=${l}&style=normal&tilematrixset=3857&tilematrix={z}&tilerow={y}&tilecol={x}&format=image/png`,{maxNativeZoom:max,maxZoom:19,attribution:'© Shom',...o});
const IGNW=(l,tms,min,max,fmt,o={})=>L.tileLayer(`https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${l}&STYLE=normal&TILEMATRIXSET=${tms}&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=${fmt}`,{minNativeZoom:min,maxNativeZoom:max,maxZoom:19,...o});
const carto=()=>L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/png',{maxNativeZoom:18,maxZoom:19,attribution:'© IGN'});
const bases={
 'Carte marine (Shom-IGN)':L.layerGroup([carto(),IGNW('GEOGRAPHICALGRIDSYSTEMS.COASTALMAPS','PM_6_16',6,16,'image/png',{attribution:'© Shom-IGN, non destiné à la navigation',className:'coastchart'})]),
 'Plan (IGN)':L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/png',{maxNativeZoom:18,maxZoom:19,attribution:'© IGN, Plan IGN'}),
 'Photo aérienne (IGN)':L.layerGroup([carto(),IGNW('HR.ORTHOIMAGERY.ORTHOPHOTOS','PM_6_19',6,19,'image/jpeg',{attribution:'© IGN'})])
};
const wms=(url,layers,o={})=>L.tileLayer.wms(url,{layers,format:'image/png',transparent:true,version:'1.1.1',...o});
const RELIEF=['MNT_ATL100m_HOMONIM_PBMA_3857_WMTS',13,'MNT_COTIER_GNB_PAPI_SM_20m_PBMA_3857_WMTS',15,'MNT_COTIER_MORBIHAN_TANDEM_20m_PBMA_3857_WMTS',15,'MNT_COTIER_PERTUIS_HOMONIM_20m_PBMA_3857_WMTS',15,'MNT_COTIER_ILE_DE_RE_5m_PBMA_3857_WMTS',15,'MNT_COTIER_ARCACHON_HOMONIM_20m_PBMA_3857_WMTS',15,'MNT_COTIER_GIRONDE_AVAL_20m_PBMA_3857_WMTS',15,'MNT_COTIER_DETROIT_PDC_20m_PBMA_WMTS_3857',15,'MNT_COTIER_BAIE_SJL_TANDEM_20m_3857_WMTS',15,'MNT_COTIER_PORT_SM_PAPI_SM_5m_PBMA_3857_WMTS',15,
 'L3D_MAR_NHDF_2016_2018_PYR_3857_WMTS',17,'L3D_MAR_MORBIHAN_2015_PYR_3857_WMTS',17,'L3D_MAR_PNMI_2012_PYR_3857_WMTS',17,'LITTO3D_FINISTR_2014_PYR_3857_WMTS',17,'LITTO3D_BZH_2018_2021_PYR_3857_WMTS',17,'LITTO3D_NAQ_2020_2022_PYR_PNG_3857_WMTS',17,'L3D_LIDAR_RANCE_2019_WMTS_3857',17,'L3D_LIDAR_ROCHES_DOUVRES_BARNOUIC_2022_WMTS_3857',17,'MNT_MED100m_GDL_CA_HOMONIM_PBMA_3857_WMTS',13,'LITTO3D_PACA_2015_PYR_3857_WMTS',17,'L3D_LIDAR_CORSE_2017_2018_PYR_3857_WMTS',17];
const relief=L.layerGroup();for(let i=0;i<RELIEF.length;i+=2)SHOMW(RELIEF[i],RELIEF[i+1],{opacity:.75}).addTo(relief);
const overlays={
 'Balisage (OpenSeaMap)':L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png',{maxZoom:18,attribution:'OpenSeaMap'}),
 'Épaves et obstructions (Shom)':L.layerGroup([SHOMW('EPAVES_PYR-PNG_WLD_3857_WMTS',17)]),
 'Nature des fonds (Shom)':SHOMW('NDF_PYR-PNG_WLD_3857_WMTS',13,{opacity:.6}),
 'Relief sous-marin détaillé (Shom, Litto3D)':relief,
 'Profondeurs (EMODnet)':wms('https://ows.emodnet-bathymetry.eu/wms','emodnet:mean_multicolour',{opacity:.55,attribution:'EMODnet Bathymetry'}),
 'Limites de pêche (Shom)':SHOMW('LIMITES_PECHE_PYR_PNG_3857',17),
 'Aires marines protégées (OFB)':wms('https://wxs.ofb.fr/geoserver/gestion/wms','gestion:ges_omon_amp_ofb_pol_3857_vue',{opacity:.45,attribution:'OFB'}),
 'Mes spots':L.layerGroup(),
 'Mes prises':L.layerGroup(),
 'Mes chasses':L.layerGroup()
};
bases['Carte marine (Shom-IGN)'].addTo(map);
overlays['Balisage (OpenSeaMap)'].addTo(map);overlays['Épaves et obstructions (Shom)'].addTo(map);overlays['Mes spots'].addTo(map);overlays['Mes prises'].addTo(map);overlays['Mes chasses'].addTo(map);
const layerCtl=L.control.layers(bases,overlays,{collapsed:true}).addTo(map);
map.on('click movestart',()=>layerCtl.collapse());
L.control.scale({imperial:false}).addTo(map);
const pinIcon=L.divIcon({className:'pin',iconSize:[18,18],iconAnchor:[9,18]});
let probe=null;

