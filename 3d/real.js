// Real radiographs and ultrasound pictures from Lucas's class notes (USC), matched to a view and a condition.
// Keys: X-ray "condition|view", ultrasound and echo "view number|condition". f = file in real/, c = what the picture shows.
const REAL=(()=>{
 const rl={f:'x_rl',c:'Right lateral thorax of a normal dog. Lines from your notes: trachea (green), heart (blue), caudal vena cava and the crura of the diaphragm (orange and white). The cava joins the more cranial crus.'},
  nt={f:'x_normal',c:'Normal lateral thorax: black, well-inflated lungs with vessels that taper towards the edge, a normal heart and a sharp diaphragm.'},
  ll={f:'x_ll',c:'Left lateral thorax of a normal dog, with the same lines. Here the cava (orange) joins the more caudal crus.'},
  ht={f:'x_heart',c:'11-year-old small-breed dog with a loud left apical murmur: left atrial enlargement on the lateral view.'},
  h2={f:'x_heart2',c:'Dobermann with dilated cardiomyopathy, lateral and DV: a tall, wide heart that lifts the trachea.'},
  pl={f:'x_pleural',c:'Pleural effusion in a dog with fast, shallow breathing, lateral view.'},
  px={f:'x_ptx',c:'Pneumothorax in a cat after a fall: the heart is lifted off the sternum, and the lung lobes are pulled away from the chest wall with black space around them.'},
  fl={f:'x_fluid',c:'Free abdominal fluid in a dog with a distended belly: the organs are very hard to see.'},
  st=[{f:'u_stone',c:'Bladder of a dog with blood in the urine: a stone, bright and curved, with a black shadow behind it.'},{f:'u_stone2',c:'Bladder (“vejiga”) with stones: a bright curved line that casts a black shadow.'}];
 return{
 xray:{'normal|rl':[rl,nt],'normal|ll':[ll,nt],'normal|vd':[{f:'x_vd',c:'DV (left picture) and VD (right picture) of a normal thorax. Heart outlined in blue, diaphragm in yellow.'}],
  'heart|rl':[ht,h2],'heart|ll':[ht,h2],'heart|vd':[h2],'pleural|rl':[pl],'pleural|ll':[pl],'ptx|rl':[px],'ptx|ll':[px],'fluid|rl':[fl],'fluid|ll':[fl],
  'gdv|rl':[{f:'x_gdv',c:'GDV, right lateral view: a huge gas-filled stomach divided into compartments.'},{f:'x_gdv2',c:'GDV, right lateral abdominal view of a large dog with unproductive retching.'}]},
 abdo:{'0|normal':[{f:'u_dh',c:'Liver and gallbladder, with the bright line of the diaphragm. The liver just beyond the gallbladder looks brighter: sound passes easily through fluid.'},{f:'u_mirror',c:'Mirror image: liver tissue appears on both sides of the bright curved line of the diaphragm.'}],
  '1|normal':[{f:'u_liver',c:'Liver. The vessel cut across, with bright walls, is a portal vein. The long vessel with no visible wall is a hepatic vein.'}],
  '2|normal':[{f:'u_stomach',c:'Stomach of a dog (“estómago”), with its folds.'}],
  '4|normal':[{f:'u_kidney',c:'Kidney of a dog (“riñón”), 6.8 cm long. The dark areas between the cortex and the bright centre are normal medulla.'}],
  '4|hydro':[{f:'u_hydro',c:'Hydronephrosis in a cat with a stone in the ureter: the renal pelvis is wide and full of black fluid.'},{f:'u_hydro2',c:'Severe hydronephrosis in a dog with a stone in the ureter: fluid has replaced almost the whole kidney.'}],
  '6|normal':[{f:'u_adrenal',c:'Left adrenal gland of a dog, outlined in red, lying under the aorta. The calipers measure 0.60 cm.'}],
  '7|normal':[{f:'u_hr',c:'Liver (HG) on the left of the screen and right kidney (RD) on the right. Cr cranial, Cd caudal, Do dorsal, Ve ventral.'}],
  '8|normal':[{f:'u_pancreas',c:'Normal pancreas of a dog: right lobe (left picture) and left lobe (right picture).'}],
  '9|stone':st,'10|stone':st},
 echo:{'2|pe':[{f:'e_pe',c:'Pericardial effusion in a dog, short axis: the black space around the heart is fluid inside the pericardium.'}],
  '2|normal':[{f:'e_mmode',c:'M-mode trace recorded through this view: depth is vertical and time is horizontal, so the moving walls draw waves. You measure the LV in diastole and systole from it.'}],
  '5|mmvd':[{f:'e_doppler',c:'Colour Doppler of the heart: a mosaic of mixed, bright colours filling a chamber means turbulent, fast flow.'}]}}})();
