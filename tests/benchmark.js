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
/* A second set, written after the first run and never used to choose words. The final score comes from this one. */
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
/* The words version 3.1 searched for on the same topics. "look" marks a word it then looked up in MeSH, which added up to five other names. */
const WAS={"smog and respiratory disease":[{"w":["air pollution","particulate matter","PM2.5","air quality"],"look":false},{"w":["respiratory disease"],"look":true}],"antimicrobial resistance in poultry":[{"w":["antimicrobial resistance","antibiotic resistance","drug-resistant"],"look":false},{"w":["poultry"],"look":true}],"extreme heat and pregnancy":[{"w":["extreme heat","heatwave","heat wave","heatwaves","heat waves","high temperature","heat exposure"],"look":false},{"w":["pregnancy","pregnant","antenatal","prenatal"],"look":false}],"air pollution and asthma":[{"w":["air pollution","particulate matter","PM2.5","air quality"],"look":false},{"w":["asthma"],"look":false}],"smoking and lung cancer":[{"w":["smoking","tobacco"],"look":false},{"w":["lung"],"look":true},{"w":["cancer","neoplasm","tumour","tumor"],"look":false}],"burnout in nurses":[{"w":["burnout","psychological stress"],"look":false},{"w":["nurses","health workers","healthcare workers","physicians"],"look":false}],"obesity and depression":[{"w":["obesity","overweight"],"look":false},{"w":["depression","depressive"],"look":false}],"food insecurity and diabetes":[{"w":["food insecurity","food security","hunger"],"look":false},{"w":["diabetes","diabetic"],"look":false}],"pesticides and farmers":[{"w":["pesticides","pesticide"],"look":false},{"w":["farmers"],"look":true}],"drinking water and diarrhoea":[{"w":["drinking water","water quality","unsafe water"],"look":false},{"w":["diarrhoea","diarrhea"],"look":false}],"malaria in pregnancy":[{"w":["malaria"],"look":false},{"w":["pregnancy","pregnant","antenatal","prenatal"],"look":false}],"breast cancer screening":[{"w":["breast"],"look":true},{"w":["cancer","neoplasm","tumour","tumor"],"look":false},{"w":["screening"],"look":false}],"screen time and sleep":[{"w":["screen time","smartphone use","digital media use","media use"],"look":false},{"w":["sleep","insomnia","sleep quality"],"look":false}],"domestic violence and pregnancy":[{"w":["domestic violence","intimate partner violence","spousal violence"],"look":false},{"w":["pregnancy","pregnant","antenatal","prenatal"],"look":false}],"health insurance and poverty":[{"w":["health insurance","social health protection","Sehat Sahulat","universal health coverage"],"look":false},{"w":["poverty","poor households","low-income","socioeconomic status"],"look":false}],"noise and sleep":[{"w":["noise exposure","traffic noise","environmental noise"],"look":false},{"w":["sleep","insomnia","sleep quality"],"look":false}],"green space and mental health":[{"w":["green space","green spaces","greenness","urban parks"],"look":false},{"w":["mental health","mental illness","depression","anxiety","psychological distress"],"look":false}],"stroke rehabilitation":[{"w":["stroke"],"look":false},{"w":["rehabilitation"],"look":true}],"kidney disease and high blood pressure":[{"w":["kidney disease","renal disease"],"look":false},{"w":["high blood pressure","hypertension"],"look":false}],"social media and eating disorders":[{"w":["social media","facebook","instagram","tiktok"],"look":false},{"w":["eating disorders","eating disorder","anorexia","bulimia"],"look":false}],"vaccine hesitancy in parents":[{"w":["vaccine","vaccination","immunization","immunisation"],"look":false},{"w":["hesitancy"],"look":true},{"w":["parents"],"look":true}],"lead exposure and cognition":[{"w":["lead exposure","lead poisoning","blood lead"],"look":false},{"w":["cognition"],"look":true}],"microplastics in food":[{"w":["microplastics","microplastic","plastic pollution"],"look":false},{"w":["food"],"look":true}],"self-medication with antibiotics":[{"w":["self-medication","self medication","over-the-counter"],"look":false},{"w":["antibiotic","antimicrobial"],"look":false}],"epilepsy and stigma":[{"w":["epilepsy"],"look":true},{"w":["stigma"],"look":false}],"anxiety in medical students":[{"w":["anxiety"],"look":false},{"w":["medical students","university students","college students","undergraduates"],"look":false}],"cholera and sanitation":[{"w":["cholera"],"look":true},{"w":["sanitation","hygiene","handwashing"],"look":false}],"oral health in older adults":[{"w":["oral health"],"look":true},{"w":["older adults","older people","elderly","geriatric"],"look":false}],"rabies in dogs":[{"w":["rabies"],"look":true},{"w":["dogs"],"look":true}],"loneliness in older people":[{"w":["loneliness"],"look":true},{"w":["older people","older adults","elderly","geriatric"],"look":false}],"postpartum depression and breastfeeding":[{"w":["postpartum","postnatal","breastfeeding"],"look":false},{"w":["depression","depressive"],"look":false},{"w":["breastfeeding","breast feeding"],"look":false}],"heart disease and air pollution":[{"w":["heart disease","cardiovascular disease","coronary"],"look":false},{"w":["air pollution","particulate matter","PM2.5","air quality"],"look":false}],"physical activity and dementia":[{"w":["physical activity","exercise"],"look":false},{"w":["dementia"],"look":true}],"hepatitis C and drug use":[{"w":["hepatitis C","hepatitis B","viral hepatitis"],"look":false},{"w":["drug use","substance use","substance abuse","alcohol use"],"look":false}],"flood and mental health":[{"w":["flood","floods","flooding"],"look":false},{"w":["mental health","mental illness","depression","anxiety","psychological distress"],"look":false}],"typhoid and vaccination":[{"w":["typhoid","enteric fever","salmonella typhi"],"look":false},{"w":["vaccination","immunization","immunisation","vaccine"],"look":false}],"hepatitis B and health workers":[{"w":["hepatitis B","hepatitis C","viral hepatitis"],"look":false},{"w":["health workers","healthcare workers","nurses","physicians"],"look":false}],"road accidents and alcohol":[{"w":["road traffic accident","road traffic injury","traffic accident","road crash"],"look":false},{"w":["alcohol"],"look":true}],"sleep and diabetes":[{"w":["sleep","insomnia","sleep quality"],"look":false},{"w":["diabetes","diabetic"],"look":false}],"air pollution and stroke":[{"w":["air pollution","particulate matter","PM2.5","air quality"],"look":false},{"w":["stroke"],"look":false}],"malnutrition and tuberculosis":[{"w":["malnutrition","stunting","stunted","wasting","undernutrition"],"look":false},{"w":["tuberculosis"],"look":false}],"HIV stigma":[{"w":["HIV","AIDS"],"look":false},{"w":["stigma"],"look":false}],"suicide in doctors":[{"w":["suicide","suicidal","self-harm"],"look":false},{"w":["doctor","physician","medical officer","general practitioner","medical graduate"],"look":false}],"heat waves and mortality":[{"w":["heat waves","extreme heat","heatwave","heat wave","heatwaves","high temperature","heat exposure"],"look":false},{"w":["mortality"],"look":true}],"arsenic in drinking water":[{"w":["arsenic"],"look":true},{"w":["drinking water","water quality","unsafe water"],"look":false}],"bullying and depression":[{"w":["bullying","cyberbullying","peer victimization"],"look":false},{"w":["depression","depressive"],"look":false}],"telemedicine for diabetes":[{"w":["telemedicine","digital health","mHealth","mobile health","telehealth"],"look":false},{"w":["diabetes","diabetic"],"look":false}],"anaemia in pregnancy":[{"w":["anaemia","anemia"],"look":false},{"w":["pregnancy","pregnant","antenatal","prenatal"],"look":false}],"caesarean wound infection":[{"w":["caesarean","cesarean"],"look":false},{"w":["wound infection"],"look":true}],"refugees and mental health":[{"w":["refugees","refugee","internally displaced","asylum seekers"],"look":false},{"w":["mental health","mental illness","depression","anxiety","psychological distress"],"look":false}],"obesity and sugary drinks":[{"w":["obesity","overweight"],"look":false},{"w":["sugary drinks"],"look":true}],"hearing loss and noise":[{"w":["hearing loss"],"look":true},{"w":["noise exposure","traffic noise","environmental noise"],"look":false}],"COVID-19 and anxiety":[{"w":["COVID-19","SARS-CoV-2"],"look":false},{"w":["anxiety"],"look":false}],"dengue and climate":[{"w":["dengue"],"look":false},{"w":["climate","climate change","global warming"],"look":false}],"bed nets and malaria":[{"w":["bed nets"],"look":true},{"w":["malaria"],"look":false}],"falls in older people":[{"w":["falls"],"look":true},{"w":["older people","older adults","elderly","geriatric"],"look":false}],"autism and parents":[{"w":["autism","autistic"],"look":false},{"w":["parents"],"look":true}],"cervical cancer and HPV vaccine":[{"w":["cervical"],"look":true},{"w":["cancer","neoplasm","tumour","tumor"],"look":false},{"w":["hpv"],"look":true},{"w":["vaccine","vaccination","immunization","immunisation"],"look":false}],"salt and blood pressure":[{"w":["salt"],"look":true},{"w":["blood pressure","hypertension"],"look":false}],"breastfeeding and obesity":[{"w":["breastfeeding","breast feeding"],"look":false},{"w":["obesity","overweight"],"look":false}]};
