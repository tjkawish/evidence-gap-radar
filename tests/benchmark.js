/* What the live test compares the radar with. Both lists were written down before the radar was run on them (24 December 2026).
   1. FIND: topics as a person would type them, with the two MeSH headings that PubMed's librarians use for the same thing. */
const FIND=`smog and respiratory disease|Air Pollution|Respiratory Tract Diseases
antimicrobial resistance in poultry|Drug Resistance, Microbial|Poultry
extreme heat and pregnancy|Hot Temperature|Pregnancy
air pollution and asthma|Air Pollution|Asthma
smoking and lung cancer|Smoking|Lung Neoplasms
burnout in nurses|Burnout, Professional|Nurses
obesity and depression|Obesity|Depression
food insecurity and diabetes|Food Insecurity|Diabetes Mellitus
pesticides and farmers|Pesticides|Farmers
drinking water and diarrhoea|Drinking Water|Diarrhea
malaria in pregnancy|Malaria|Pregnancy
breast cancer screening|Breast Neoplasms|Mass Screening
screen time and sleep|Screen Time|Sleep
domestic violence and pregnancy|Domestic Violence|Pregnancy
health insurance and poverty|Insurance, Health|Poverty
noise and sleep|Noise|Sleep
green space and mental health|Parks, Recreational|Mental Health
stroke rehabilitation|Stroke|Rehabilitation
kidney disease and high blood pressure|Kidney Diseases|Hypertension
social media and eating disorders|Social Media|Feeding and Eating Disorders
vaccine hesitancy in parents|Vaccination Hesitancy|Parents
lead exposure and cognition|Lead Poisoning|Cognition
microplastics in food|Microplastics|Food
self-medication with antibiotics|Self Medication|Anti-Bacterial Agents
epilepsy and stigma|Epilepsy|Social Stigma
anxiety in medical students|Anxiety|Students, Medical
cholera and sanitation|Cholera|Sanitation
oral health in older adults|Oral Health|Aged
rabies in dogs|Rabies|Dogs
loneliness in older people|Loneliness|Aged
postpartum depression and breastfeeding|Depression, Postpartum|Breast Feeding
heart disease and air pollution|Cardiovascular Diseases|Air Pollution
physical activity and dementia|Exercise|Dementia
hepatitis C and drug use|Hepatitis C|Substance-Related Disorders
flood and mental health|Floods|Mental Disorders`.split("\n").map(x=>{const [t,a,b]=x.split("|");return {t,a,b};});
/* A second set, written after the first run. It showed that the first fixes helped only the topics they were made for, which led to matching nearby words. */
const FRESH=`typhoid and vaccination|Typhoid Fever|Vaccination
hepatitis B and health workers|Hepatitis B|Health Personnel
road accidents and alcohol|Accidents, Traffic|Alcohol Drinking
sleep and diabetes|Sleep|Diabetes Mellitus
air pollution and stroke|Air Pollution|Stroke
malnutrition and tuberculosis|Malnutrition|Tuberculosis
HIV stigma|HIV Infections|Social Stigma
suicide in doctors|Suicide|Physicians
heat waves and mortality|Extreme Heat|Mortality
arsenic in drinking water|Arsenic|Drinking Water
bullying and depression|Bullying|Depression
telemedicine for diabetes|Telemedicine|Diabetes Mellitus
anaemia in pregnancy|Anemia|Pregnancy
caesarean wound infection|Cesarean Section|Surgical Wound Infection
refugees and mental health|Refugees|Mental Health
obesity and sugary drinks|Obesity|Sugar-Sweetened Beverages
hearing loss and noise|Hearing Loss|Noise
COVID-19 and anxiety|COVID-19|Anxiety
dengue and climate|Dengue|Climate
bed nets and malaria|Insecticide-Treated Bednets|Malaria
falls in older people|Accidental Falls|Aged
autism and parents|Autism Spectrum Disorder|Parents
cervical cancer and HPV vaccine|Uterine Cervical Neoplasms|Papillomavirus Vaccines
salt and blood pressure|Sodium Chloride, Dietary|Blood Pressure
breastfeeding and obesity|Breast Feeding|Obesity`.split("\n").map(x=>{const [t,a,b]=x.split("|");return {t,a,b};});
/* A third set, written before nearby-word matching was tried on it and never used to change anything. The published score comes from this one. */
const FINAL=`asthma and obesity|Asthma|Obesity
HIV testing in pregnancy|HIV Testing|Pregnancy
cataract surgery in diabetics|Cataract Extraction|Diabetes Mellitus
epilepsy and pregnancy|Epilepsy|Pregnancy
tuberculosis and smoking|Tuberculosis|Smoking
kidney stones and diet|Kidney Calculi|Diet
migraine and sleep|Migraine Disorders|Sleep
shift work and cancer|Shift Work Schedule|Neoplasms
back pain in nurses|Back Pain|Nurses
head injury and helmets|Craniocerebral Trauma|Head Protective Devices
vitamin D and depression|Vitamin D|Depression
mosquito control and dengue|Mosquito Control|Dengue
malaria vaccine in children|Malaria Vaccines|Child
eczema and quality of life|Dermatitis, Atopic|Quality of Life
e-cigarettes and teenagers|Vaping|Adolescent
exercise and osteoporosis|Exercise|Osteoporosis
poverty and tuberculosis|Poverty|Tuberculosis
thalassaemia screening|Thalassemia|Mass Screening
dental caries and sugar|Dental Caries|Dietary Sucrose
premature birth and air pollution|Premature Birth|Air Pollution
pesticide poisoning and suicide|Pesticides|Suicide
loneliness and depression|Loneliness|Depression
smoking cessation and cancer|Smoking Cessation|Neoplasms
gestational diabetes and exercise|Diabetes, Gestational|Exercise`.split("\n").map(x=>{const [t,a,b]=x.split("|");return {t,a,b};});
/* A fourth set, written before the word lists of version 3.3 were measured on it. Seven lists were added or changed after that (hand washing, worms, prisoners, food allergy, shift work, liver disease, gaming). */
const FOURTH=`hepatitis B in pregnancy|Hepatitis B|Pregnancy
obesity and high blood pressure|Obesity|Hypertension
indoor air pollution and pneumonia|Air Pollution, Indoor|Pneumonia
night shifts in nurses|Shift Work Schedule|Nurses
alcohol and liver disease|Alcohol Drinking|Liver Diseases
diabetic foot and amputation|Diabetic Foot|Amputation, Surgical
measles outbreaks and vaccination|Measles|Measles Vaccine
malaria and anaemia|Malaria|Anemia
cervical cancer screening|Uterine Cervical Neoplasms|Early Detection of Cancer
stroke and depression|Stroke|Depression
asthma and smoking|Asthma|Smoking
food allergy and asthma|Food Hypersensitivity|Asthma
HIV and tuberculosis|HIV Infections|Tuberculosis
physical activity and heart disease|Exercise|Cardiovascular Diseases
elder abuse and dementia|Elder Abuse|Dementia
self-harm in prisoners|Self-Injurious Behavior|Prisoners
snoring and high blood pressure|Snoring|Hypertension
rabies vaccination in dogs|Rabies Vaccines|Dogs
worms and malnutrition|Helminthiasis|Malnutrition
breastfeeding and HIV|Breast Feeding|HIV Infections
video games and sleep|Video Games|Sleep
lead and anaemia|Lead Poisoning|Anemia
unemployment and mental health|Unemployment|Mental Health
hand washing in hospitals|Hand Disinfection|Hospitals`.split("\n").map(x=>{const [t,a,b]=x.split("|");return {t,a,b};});
/* 2. SAID: what published reviews of one country's research say is missing (-) or well covered (+), with the review's PubMed ID. */
const SAID=`palliative care|India|40818952|-Follow-up over time;-Costs
electroconvulsive therapy|India|41924509|-Follow-up over time;-Costs;-People's experiences
obesity in adolescents|India|40474315|-Follow-up over time;-People's experiences;-Women and men compared;+Causes and risk factors
transgender health|India|37079524|-Follow-up over time;-Trials
postpartum contraception|Ethiopia|42406745|-People's experiences;-Follow-up over time
dementia|Indonesia|41801879|-Follow-up over time;+Causes and risk factors
tobacco control|South Africa|41378550|-Follow-up over time;-Trials;-People's experiences
diabetes|Pakistan|39649227|-Follow-up over time
multimorbidity|India|40620532|-Follow-up over time;+Costs
adolescent health services|Ghana|39650832|-Follow-up over time;-Trials
heart disease and HIV|Ethiopia|42085370|-Follow-up over time;-Trials
suicide and self-harm|Pakistan|42118706|-Rural and low-income groups;-Follow-up over time;+Causes and risk factors
radiology|Ethiopia|39735521|-Trials;-Reviews of the evidence;-AI and digital tools
cancer screening|Bangladesh|38752425|-People's experiences;-Follow-up over time
neurosurgery|Ethiopia|35609725|-Trials;-Reviews of the evidence;+Follow-up over time
physical activity|Bangladesh|31830665|-Trials;-Follow-up over time
mental health stigma|Nepal|35086602|-Children and teenagers;-Trials
oral health|Nepal|43200234|-Follow-up over time
rabies|Uganda|41159103|-Trials
child malnutrition|Bangladesh|43120459|+Causes and risk factors;-AI and digital tools
dementia|India|39961183|-Climate and environment
refugees|Ethiopia|43068205|+People's experiences
HIV in fishing communities|Uganda|33793652|-Trials;+Causes and risk factors;+People's experiences
leptospirosis|India|33693843|-Trials
periodontal disease|India|42465732|-Costs;-Follow-up over time
neurosurgery|Pakistan|42703126|+Follow-up over time
primary health care|Ethiopia|40244967|+People's experiences
asymptomatic malaria|Ethiopia|38089933|-Follow-up over time
snakebite|India|40586657|-People's experiences
silicosis|India|39881375|+People's experiences`.split("\n").map(x=>{const [t,c,p,s]=x.split("|");return {t,c,p,s:s.split(";").map(y=>({gap:y[0]==="-",l:y.slice(1)}))};});

/* A second set of reviews, from other countries, written down after the rules were final and before they were run on it. */
const SAID2=`physical activity|Thailand|29898706|-Follow-up over time
orthopaedics|Tanzania|38837974|-Trials;+Follow-up over time
burnout in nurses|Saudi Arabia|42989535|-Follow-up over time;-Trials
HIV in young people|Brazil|29020929|-Follow-up over time;+Causes and risk factors
obesity|Malaysia|30066661|-Trials;-People's experiences;-Costs;-Reviews of the evidence
multimorbidity|China|40545772|-Follow-up over time
mental health stigma|China|40922815|-Follow-up over time
childhood cancer survivors|China|43099673|-Follow-up over time;-Rural and low-income groups
substance use|Saudi Arabia|32552804|-Follow-up over time
mammography|Brazil|34388860|-People's experiences;-Follow-up over time;+Causes and risk factors
mental health of physicians|Saudi Arabia|40843227|-Follow-up over time
food environment|Brazil|37232243|-Rural and low-income groups
gestational diabetes|Vietnam|42802976|-Follow-up over time
musculoskeletal disorders in teachers|China|43150103|-Follow-up over time;-Trials
active travel in children|China|42621551|-Follow-up over time
nursing homes|Brazil|33562863|-Trials;+People's experiences
physical activity|Saudi Arabia|37185448|-Follow-up over time
migrant health|Malaysia|33462099|+People's experiences
hip fracture|China|41377718|+People's experiences;-Trials`.split("\n").map(x=>{const [t,c,p,s]=x.split("|");return {t,c,p,s:s.split(";").map(y=>({gap:y[0]==="-",l:y.slice(1)}))};});
/* The words version 3.1 searched for on the same topics. "look" marks a word it then looked up in MeSH, which added the heading and up to five other names. */
const WAS={"smog and respiratory disease":[{"w":["air pollution","particulate matter","PM2.5","air quality"],"m":["Air Pollution"],"look":false},{"w":["respiratory disease"],"m":[],"look":true}],"antimicrobial resistance in poultry":[{"w":["antimicrobial resistance","antibiotic resistance","drug-resistant"],"m":["Drug Resistance, Microbial"],"look":false},{"w":["poultry"],"m":[],"look":true}],"extreme heat and pregnancy":[{"w":["extreme heat","heatwave","heat wave","heatwaves","heat waves","high temperature","heat exposure"],"m":["Extreme Heat"],"look":false},{"w":["pregnancy","pregnant","antenatal","prenatal"],"m":["Pregnancy"],"look":false}],"air pollution and asthma":[{"w":["air pollution","particulate matter","PM2.5","air quality"],"m":["Air Pollution"],"look":false},{"w":["asthma"],"m":["Asthma"],"look":false}],"smoking and lung cancer":[{"w":["smoking","tobacco"],"m":["Tobacco Use","Smoking"],"look":false},{"w":["lung"],"m":[],"look":true},{"w":["cancer","neoplasm","tumour","tumor"],"m":["Neoplasms"],"look":false}],"burnout in nurses":[{"w":["burnout","psychological stress"],"m":["Burnout, Professional","Stress, Psychological"],"look":false},{"w":["nurses","health workers","healthcare workers","physicians"],"m":["Health Personnel"],"look":false}],"obesity and depression":[{"w":["obesity","overweight"],"m":["Obesity"],"look":false},{"w":["depression","depressive"],"m":["Depression","Depressive Disorder"],"look":false}],"food insecurity and diabetes":[{"w":["food insecurity","food security","hunger"],"m":["Food Insecurity"],"look":false},{"w":["diabetes","diabetic"],"m":["Diabetes Mellitus"],"look":false}],"pesticides and farmers":[{"w":["pesticides","pesticide"],"m":["Pesticides"],"look":false},{"w":["farmers"],"m":[],"look":true}],"drinking water and diarrhoea":[{"w":["drinking water","water quality","unsafe water"],"m":["Drinking Water"],"look":false},{"w":["diarrhoea","diarrhea"],"m":["Diarrhea"],"look":false}],"malaria in pregnancy":[{"w":["malaria"],"m":["Malaria"],"look":false},{"w":["pregnancy","pregnant","antenatal","prenatal"],"m":["Pregnancy"],"look":false}],"breast cancer screening":[{"w":["breast"],"m":[],"look":true},{"w":["cancer","neoplasm","tumour","tumor"],"m":["Neoplasms"],"look":false},{"w":["screening"],"m":["Mass Screening"],"look":false}],"screen time and sleep":[{"w":["screen time","smartphone use","digital media use","media use"],"m":["Screen Time"],"look":false},{"w":["sleep","insomnia","sleep quality"],"m":["Sleep"],"look":false}],"domestic violence and pregnancy":[{"w":["domestic violence","intimate partner violence","spousal violence"],"m":["Domestic Violence"],"look":false},{"w":["pregnancy","pregnant","antenatal","prenatal"],"m":["Pregnancy"],"look":false}],"health insurance and poverty":[{"w":["health insurance","social health protection","Sehat Sahulat","universal health coverage"],"m":["Insurance, Health"],"look":false},{"w":["poverty","poor households","low-income","socioeconomic status"],"m":["Poverty"],"look":false}],"noise and sleep":[{"w":["noise exposure","traffic noise","environmental noise"],"m":["Noise"],"look":false},{"w":["sleep","insomnia","sleep quality"],"m":["Sleep"],"look":false}],"green space and mental health":[{"w":["green space","green spaces","greenness","urban parks"],"m":["Parks, Recreational"],"look":false},{"w":["mental health","mental illness","depression","anxiety","psychological distress"],"m":["Mental Health","Mental Disorders"],"look":false}],"stroke rehabilitation":[{"w":["stroke"],"m":["Stroke"],"look":false},{"w":["rehabilitation"],"m":[],"look":true}],"kidney disease and high blood pressure":[{"w":["kidney disease","renal disease"],"m":["Kidney Diseases"],"look":false},{"w":["high blood pressure","hypertension"],"m":["Hypertension"],"look":false}],"social media and eating disorders":[{"w":["social media","facebook","instagram","tiktok"],"m":["Social Media"],"look":false},{"w":["eating disorders","eating disorder","anorexia","bulimia"],"m":["Feeding and Eating Disorders"],"look":false}],"vaccine hesitancy in parents":[{"w":["vaccine","vaccination","immunization","immunisation"],"m":["Vaccination","Immunization Programs"],"look":false},{"w":["hesitancy"],"m":[],"look":true},{"w":["parents"],"m":[],"look":true}],"lead exposure and cognition":[{"w":["lead exposure","lead poisoning","blood lead"],"m":["Lead Poisoning"],"look":false},{"w":["cognition"],"m":[],"look":true}],"microplastics in food":[{"w":["microplastics","microplastic","plastic pollution"],"m":["Microplastics"],"look":false},{"w":["food"],"m":[],"look":true}],"self-medication with antibiotics":[{"w":["self-medication","self medication","over-the-counter"],"m":["Self Medication"],"look":false},{"w":["antibiotic","antimicrobial"],"m":["Anti-Bacterial Agents"],"look":false}],"epilepsy and stigma":[{"w":["epilepsy"],"m":[],"look":true},{"w":["stigma"],"m":["Social Stigma"],"look":false}],"anxiety in medical students":[{"w":["anxiety"],"m":["Anxiety","Anxiety Disorders"],"look":false},{"w":["medical students","university students","college students","undergraduates"],"m":[],"look":false}],"cholera and sanitation":[{"w":["cholera"],"m":[],"look":true},{"w":["sanitation","hygiene","handwashing"],"m":["Sanitation","Hygiene"],"look":false}],"oral health in older adults":[{"w":["oral health"],"m":[],"look":true},{"w":["older adults","older people","elderly","geriatric"],"m":["Aged"],"look":false}],"rabies in dogs":[{"w":["rabies"],"m":[],"look":true},{"w":["dogs"],"m":[],"look":true}],"loneliness in older people":[{"w":["loneliness"],"m":[],"look":true},{"w":["older people","older adults","elderly","geriatric"],"m":["Aged"],"look":false}],"postpartum depression and breastfeeding":[{"w":["postpartum","postnatal","breastfeeding"],"m":["Postpartum Period"],"look":false},{"w":["depression","depressive"],"m":["Depression","Depressive Disorder"],"look":false},{"w":["breastfeeding","breast feeding"],"m":["Breast Feeding"],"look":false}],"heart disease and air pollution":[{"w":["heart disease","cardiovascular disease","coronary"],"m":["Cardiovascular Diseases"],"look":false},{"w":["air pollution","particulate matter","PM2.5","air quality"],"m":["Air Pollution"],"look":false}],"physical activity and dementia":[{"w":["physical activity","exercise"],"m":["Exercise"],"look":false},{"w":["dementia"],"m":[],"look":true}],"hepatitis C and drug use":[{"w":["hepatitis C","hepatitis B","viral hepatitis"],"m":["Hepatitis, Viral, Human"],"look":false},{"w":["drug use","substance use","substance abuse","alcohol use"],"m":["Substance-Related Disorders"],"look":false}],"flood and mental health":[{"w":["flood","floods","flooding"],"m":["Floods"],"look":false},{"w":["mental health","mental illness","depression","anxiety","psychological distress"],"m":["Mental Health","Mental Disorders"],"look":false}],"typhoid and vaccination":[{"w":["typhoid","enteric fever","salmonella typhi"],"m":["Typhoid Fever"],"look":false},{"w":["vaccination","immunization","immunisation","vaccine"],"m":["Vaccination","Immunization Programs"],"look":false}],"hepatitis B and health workers":[{"w":["hepatitis B","hepatitis C","viral hepatitis"],"m":["Hepatitis, Viral, Human"],"look":false},{"w":["health workers","healthcare workers","nurses","physicians"],"m":["Health Personnel"],"look":false}],"road accidents and alcohol":[{"w":["road traffic accident","road traffic injury","traffic accident","road crash"],"m":["Accidents, Traffic"],"look":false},{"w":["alcohol"],"m":[],"look":true}],"sleep and diabetes":[{"w":["sleep","insomnia","sleep quality"],"m":["Sleep"],"look":false},{"w":["diabetes","diabetic"],"m":["Diabetes Mellitus"],"look":false}],"air pollution and stroke":[{"w":["air pollution","particulate matter","PM2.5","air quality"],"m":["Air Pollution"],"look":false},{"w":["stroke"],"m":["Stroke"],"look":false}],"malnutrition and tuberculosis":[{"w":["malnutrition","stunting","stunted","wasting","undernutrition"],"m":["Malnutrition"],"look":false},{"w":["tuberculosis"],"m":["Tuberculosis"],"look":false}],"HIV stigma":[{"w":["HIV","AIDS"],"m":["HIV Infections"],"look":false},{"w":["stigma"],"m":["Social Stigma"],"look":false}],"suicide in doctors":[{"w":["suicide","suicidal","self-harm"],"m":["Suicide","Self-Injurious Behavior"],"look":false},{"w":["doctor","physician","medical officer","general practitioner","medical graduate"],"m":["Physicians"],"look":false}],"heat waves and mortality":[{"w":["heat waves","extreme heat","heatwave","heat wave","heatwaves","high temperature","heat exposure"],"m":["Extreme Heat"],"look":false},{"w":["mortality"],"m":[],"look":true}],"arsenic in drinking water":[{"w":["arsenic"],"m":[],"look":true},{"w":["drinking water","water quality","unsafe water"],"m":["Drinking Water"],"look":false}],"bullying and depression":[{"w":["bullying","cyberbullying","peer victimization"],"m":["Bullying"],"look":false},{"w":["depression","depressive"],"m":["Depression","Depressive Disorder"],"look":false}],"telemedicine for diabetes":[{"w":["telemedicine","digital health","mHealth","mobile health","telehealth"],"m":["Telemedicine"],"look":false},{"w":["diabetes","diabetic"],"m":["Diabetes Mellitus"],"look":false}],"anaemia in pregnancy":[{"w":["anaemia","anemia"],"m":["Anemia"],"look":false},{"w":["pregnancy","pregnant","antenatal","prenatal"],"m":["Pregnancy"],"look":false}],"caesarean wound infection":[{"w":["caesarean","cesarean"],"m":["Cesarean Section"],"look":false},{"w":["wound infection"],"m":[],"look":true}],"refugees and mental health":[{"w":["refugees","refugee","internally displaced","asylum seekers"],"m":["Refugees"],"look":false},{"w":["mental health","mental illness","depression","anxiety","psychological distress"],"m":["Mental Health","Mental Disorders"],"look":false}],"obesity and sugary drinks":[{"w":["obesity","overweight"],"m":["Obesity"],"look":false},{"w":["sugary drinks"],"m":[],"look":true}],"hearing loss and noise":[{"w":["hearing loss"],"m":[],"look":true},{"w":["noise exposure","traffic noise","environmental noise"],"m":["Noise"],"look":false}],"COVID-19 and anxiety":[{"w":["COVID-19","SARS-CoV-2"],"m":["COVID-19"],"look":false},{"w":["anxiety"],"m":["Anxiety","Anxiety Disorders"],"look":false}],"dengue and climate":[{"w":["dengue"],"m":["Dengue"],"look":false},{"w":["climate","climate change","global warming"],"m":["Climate Change"],"look":false}],"bed nets and malaria":[{"w":["bed nets"],"m":[],"look":true},{"w":["malaria"],"m":["Malaria"],"look":false}],"falls in older people":[{"w":["falls"],"m":[],"look":true},{"w":["older people","older adults","elderly","geriatric"],"m":["Aged"],"look":false}],"autism and parents":[{"w":["autism","autistic"],"m":["Autism Spectrum Disorder"],"look":false},{"w":["parents"],"m":[],"look":true}],"cervical cancer and HPV vaccine":[{"w":["cervical"],"m":[],"look":true},{"w":["cancer","neoplasm","tumour","tumor"],"m":["Neoplasms"],"look":false},{"w":["hpv"],"m":[],"look":true},{"w":["vaccine","vaccination","immunization","immunisation"],"m":["Vaccination","Immunization Programs"],"look":false}],"salt and blood pressure":[{"w":["salt"],"m":[],"look":true},{"w":["blood pressure","hypertension"],"m":["Hypertension"],"look":false}],"breastfeeding and obesity":[{"w":["breastfeeding","breast feeding"],"m":["Breast Feeding"],"look":false},{"w":["obesity","overweight"],"m":["Obesity"],"look":false}],"asthma and obesity":[{"w":["asthma"],"m":["Asthma"],"look":false},{"w":["obesity","overweight"],"m":["Obesity"],"look":false}],"HIV testing in pregnancy":[{"w":["HIV","AIDS"],"m":["HIV Infections"],"look":false},{"w":["testing"],"m":[],"look":true},{"w":["pregnancy","pregnant","antenatal","prenatal"],"m":["Pregnancy"],"look":false}],"cataract surgery in diabetics":[{"w":["cataract surgery"],"m":[],"look":true},{"w":["diabetes","diabetic"],"m":["Diabetes Mellitus"],"look":false}],"epilepsy and pregnancy":[{"w":["epilepsy"],"m":[],"look":true},{"w":["pregnancy","pregnant","antenatal","prenatal"],"m":["Pregnancy"],"look":false}],"tuberculosis and smoking":[{"w":["tuberculosis"],"m":["Tuberculosis"],"look":false},{"w":["smoking","tobacco"],"m":["Tobacco Use","Smoking"],"look":false}],"kidney stones and diet":[{"w":["kidney stones"],"m":[],"look":true},{"w":["diet"],"m":[],"look":true}],"migraine and sleep":[{"w":["migraine"],"m":[],"look":true},{"w":["sleep","insomnia","sleep quality"],"m":["Sleep"],"look":false}],"shift work and cancer":[{"w":["shift work"],"m":[],"look":true},{"w":["cancer","neoplasm","tumour","tumor"],"m":["Neoplasms"],"look":false}],"back pain in nurses":[{"w":["back pain"],"m":[],"look":true},{"w":["nurses","health workers","healthcare workers","physicians"],"m":["Health Personnel"],"look":false}],"head injury and helmets":[{"w":["head injury"],"m":[],"look":true},{"w":["helmets"],"m":[],"look":true}],"vitamin D and depression":[{"w":["vitamin d"],"m":[],"look":true},{"w":["depression","depressive"],"m":["Depression","Depressive Disorder"],"look":false}],"mosquito control and dengue":[{"w":["mosquito control"],"m":[],"look":true},{"w":["dengue"],"m":["Dengue"],"look":false}],"malaria vaccine in children":[{"w":["malaria"],"m":["Malaria"],"look":false},{"w":["vaccine","vaccination","immunization","immunisation"],"m":["Vaccination","Immunization Programs"],"look":false},{"w":["children","child","infants","paediatric","pediatric"],"m":["Child","Infant"],"look":false}],"eczema and quality of life":[{"w":["eczema"],"m":[],"look":true},{"w":["quality of life"],"m":[],"look":true}],"e-cigarettes and teenagers":[{"w":["vaping","e-cigarette","electronic cigarette"],"m":["Vaping"],"look":false},{"w":["teenagers","adolescent","adolescents","youth","young people"],"m":["Adolescent"],"look":false}],"exercise and osteoporosis":[{"w":["exercise","physical activity"],"m":["Exercise"],"look":false},{"w":["osteoporosis"],"m":[],"look":true}],"poverty and tuberculosis":[{"w":["poverty","poor households","low-income","socioeconomic status"],"m":["Poverty"],"look":false},{"w":["tuberculosis"],"m":["Tuberculosis"],"look":false}],"thalassaemia screening":[{"w":["thalassaemia"],"m":[],"look":true},{"w":["screening"],"m":["Mass Screening"],"look":false}],"dental caries and sugar":[{"w":["dental caries"],"m":[],"look":true},{"w":["diabetes","diabetic","blood sugar"],"m":["Diabetes Mellitus"],"look":false}],"premature birth and air pollution":[{"w":["premature birth","preterm"],"m":["Premature Birth"],"look":false},{"w":["air pollution","particulate matter","PM2.5","air quality"],"m":["Air Pollution"],"look":false}],"pesticide poisoning and suicide":[{"w":["pesticide","pesticides"],"m":["Pesticides"],"look":false},{"w":["poisoning"],"m":[],"look":true},{"w":["suicide","suicidal","self-harm"],"m":["Suicide","Self-Injurious Behavior"],"look":false}],"loneliness and depression":[{"w":["loneliness"],"m":[],"look":true},{"w":["depression","depressive"],"m":["Depression","Depressive Disorder"],"look":false}],"smoking cessation and cancer":[{"w":["smoking","tobacco"],"m":["Tobacco Use","Smoking"],"look":false},{"w":["cessation"],"m":[],"look":true},{"w":["cancer","neoplasm","tumour","tumor"],"m":["Neoplasms"],"look":false}],"gestational diabetes and exercise":[{"w":["gestational diabetes"],"m":["Diabetes, Gestational"],"look":false},{"w":["exercise","physical activity"],"m":["Exercise"],"look":false}]};
