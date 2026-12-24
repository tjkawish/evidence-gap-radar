/* ================= 1. The library: everything people can pick =================
   One line per choice:  Label | words to look for in titles and abstracts | MeSH headings (PubMed) | PubMed publication types
   A heading can carry its own PubMed tag, such as Cohort Studies[mh:noexp]. Without one, meshTag in section 2 decides.
   "Label | words | mesh | types | also" - the optional 5th part lists words of which one must ALSO appear.
   A word marked ~ is narrower than the label. It is searched for, but typing it alone doesn't bring in the whole group:
   "respiratory disease" looks for bronchitis too, while "bronchitis" looks only for bronchitis.
   A word marked ~~ is only related, such as "vaccination coverage" for zero-dose children. It is searched for, but a paper that has nothing closer ranks lower. */
const L=t=>t.trim().split("\n").map(s=>{const [l,w,m,p,a]=s.split("|").map(x=>(x||"").trim());const f=x=>x?x.split(";").map(y=>y.trim()).filter(Boolean):[],ws=f(w);
  const it={l,w:ws.length?ws.map(x=>x.replace(/^~+/,"")):[l],m:f(m),p:f(p),a:f(a)};if(ws.some(x=>x[0]==="~"))it.key=ws.filter(x=>x[0]!=="~");const near=ws.filter(x=>x.startsWith("~~")).map(x=>x.slice(2));if(near.length)it.loose=near;return it;});
const HEADING={"DR Congo":"Democratic Republic of the Congo","Ivory Coast":"Cote d'Ivoire","South Korea":"Republic of Korea","Georgia":"Georgia (Republic)","North Macedonia":"Republic of North Macedonia","Cape Verde":"Cabo Verde","Macao":"Macau","North Korea":"Democratic People's Republic of Korea","Republic of the Congo":"Congo","Palestine":"","Greenland":"Greenland"};
const UNSAFE=new Set(["Georgia","Guinea","Niger"]); // a US state, a kind of pig and a fungus: these names are never searched on their own
const place=s=>s.split(",").map(x=>{const [l,...alt]=x.trim().split("/"),h=HEADING[l]===undefined?l:HEADING[l];return {l,w:[...(UNSAFE.has(l)?[]:[l]),...alt,...(TOWNS[l]||[])],m:h?[h]:[],p:[],a:[]};});
/* Many papers name only a city or province. Words like "Pakistani" are left out on purpose: they bring in studies of families living abroad. */
const TOWNS=Object.fromEntries(`Pakistan:Karachi,Lahore,Islamabad,Rawalpindi,Peshawar,Faisalabad,Multan,Quetta,Sindh,Khyber Pakhtunkhwa,Balochistan,Gilgit,Azad Kashmir
India:Delhi,Mumbai,Kolkata,Chennai,Bangalore,Bengaluru,Kerala,Tamil Nadu,Maharashtra,Gujarat,Uttar Pradesh,West Bengal,Karnataka,Bihar,Rajasthan,Odisha
Bangladesh:Dhaka,Chittagong,Chattogram,Sylhet,Rajshahi,Khulna,Cox's Bazar
Nepal:Kathmandu,Pokhara,Lalitpur
Sri Lanka:Colombo,Jaffna,Kandy
Afghanistan:Kabul,Herat,Kandahar
Iran:Tehran,Shiraz,Isfahan,Mashhad,Tabriz
Iraq:Baghdad,Basra,Mosul,Erbil
Saudi Arabia:Riyadh,Jeddah,Makkah
Lebanon:Beirut
Jordan:Amman,Irbid
Egypt:Cairo
Turkey:Istanbul,Ankara,Izmir
Indonesia:Jakarta,Yogyakarta,Surabaya
Philippines:Manila,Cebu
Vietnam:Hanoi,Ho Chi Minh City
Thailand:Bangkok,Chiang Mai
Malaysia:Kuala Lumpur,Selangor,Penang,Sarawak,Sabah
Myanmar:Yangon,Mandalay
Cambodia:Phnom Penh
Nigeria:Lagos,Ibadan,Abuja,Kano State,Enugu
Ethiopia:Addis Ababa,Gondar,Amhara,Oromia,Tigray
Kenya:Nairobi,Kisumu,Mombasa
Uganda:Kampala,Gulu
Tanzania:Dar es Salaam,Zanzibar,Mwanza,Dodoma
Ghana:Accra,Kumasi
South Africa:Cape Town,Johannesburg,Durban,KwaZulu-Natal,Soweto,Gauteng
Malawi:Blantyre,Lilongwe
DR Congo:Kinshasa,Kivu
China:Beijing,Shanghai,Guangzhou,Shenzhen,Wuhan,Guangdong,Sichuan
Brazil:Sao Paulo,Rio de Janeiro,Bahia
Mexico:Mexico City,Oaxaca,Chiapas
Colombia:Bogota,Medellin`.split("\n").map(s=>{const [c,t]=s.split(":");return [c,t.split(",")];}));
const COUNTRIES=place("Afghanistan,Albania,Algeria,Andorra,Angola,Antigua and Barbuda/Antigua,Argentina,Armenia,Australia,Austria,Azerbaijan,Bahamas,Bahrain,Bangladesh,Barbados,Belarus,Belgium,Belize,Benin,Bhutan,Bolivia,Bosnia and Herzegovina/Bosnia,Botswana,Brazil,Brunei,Bulgaria,Burkina Faso,Burundi,Cambodia,Cameroon,Canada,Cape Verde/Cabo Verde,Central African Republic,Chad,Chile,China,Colombia,Comoros,Costa Rica,Croatia,Cuba,Cyprus,Czech Republic/Czechia,DR Congo/Democratic Republic of the Congo/Democratic Republic of Congo,Denmark,Djibouti,Dominica,Dominican Republic,Ecuador,Egypt,El Salvador,Equatorial Guinea,Eritrea,Estonia,Eswatini/Swaziland,Ethiopia,Fiji,Finland,France,Gabon,Gambia,Georgia/Tbilisi/Republic of Georgia,Germany,Ghana,Greece,Greenland,Grenada,Guatemala,Guinea/Republic of Guinea/Conakry/Guinea Conakry/in Guinea,Guinea-Bissau,Guyana,Haiti,Honduras,Hong Kong,Hungary,Iceland,India,Indonesia,Iran,Iraq,Ireland,Israel,Italy,Ivory Coast/Cote d'Ivoire,Jamaica,Japan,Jordan,Kazakhstan,Kenya,Kiribati,Kosovo,Kuwait,Kyrgyzstan,Laos/Lao PDR,Latvia,Lebanon,Lesotho,Liberia,Libya,Liechtenstein,Lithuania,Luxembourg,Macao/Macau,Madagascar,Malawi,Malaysia,Maldives,Mali,Malta,Marshall Islands,Mauritania,Mauritius,Mexico,Micronesia,Moldova,Monaco,Mongolia,Montenegro,Morocco,Mozambique,Myanmar/Burma,Namibia,Nauru,Nepal,Netherlands,New Zealand,Nicaragua,Niger/Republic of Niger/Niamey/Zinder/Maradi/in Niger,Nigeria,North Korea/Democratic People's Republic of Korea,North Macedonia,Norway,Oman,Pakistan,Palau,Palestine/Gaza/West Bank,Panama,Papua New Guinea,Paraguay,Peru,Philippines,Poland,Portugal,Puerto Rico,Qatar,Republic of the Congo/Congo-Brazzaville/Brazzaville,Romania,Russia,Rwanda,Saint Kitts and Nevis/St Kitts,Saint Lucia/St Lucia,Saint Vincent and the Grenadines/St Vincent and the Grenadines,Samoa,San Marino,Sao Tome and Principe/Sao Tome,Saudi Arabia,Senegal,Serbia,Seychelles,Sierra Leone,Singapore,Slovakia,Slovenia,Solomon Islands,Somalia,South Africa,South Korea/Republic of Korea/Seoul,South Sudan,Spain,Sri Lanka,Sudan,Suriname,Sweden,Switzerland,Syria,Taiwan,Tajikistan,Tanzania,Thailand,Timor-Leste,Togo,Tonga,Trinidad and Tobago/Trinidad,Tunisia,Turkey/Turkiye,Turkmenistan,Tuvalu,Uganda,Ukraine,United Arab Emirates/UAE,United Kingdom/England/Scotland/Wales,United States/USA,Uruguay,Uzbekistan,Vanuatu,Venezuela,Vietnam/Viet Nam,Yemen,Zambia,Zimbabwe");
const PAKISTAN=L(`Punjab|Punjab;Lahore;Faisalabad;Rawalpindi;Multan;Sialkot;Gujranwala;Bahawalpur;Sargodha|||Pakistan;Lahore;Faisalabad;Rawalpindi;Multan;Sialkot;Gujranwala;Bahawalpur;Sargodha
Sindh|Sindh;Karachi;Hyderabad;Sukkur;Larkana;Tharparkar|||Pakistan;Karachi;Sindh;Sukkur;Larkana;Tharparkar
Khyber Pakhtunkhwa|Khyber Pakhtunkhwa;Peshawar;Swat;Mardan;Abbottabad;Swabi|||Pakistan;Khyber Pakhtunkhwa;Peshawar;Abbottabad
Balochistan|Balochistan;Baluchistan;Quetta|||Pakistan;Quetta
Gilgit-Baltistan|Gilgit-Baltistan;Gilgit;Skardu
Azad Kashmir|Azad Kashmir;Azad Jammu and Kashmir;Muzaffarabad;Neelum
Islamabad|Islamabad`);
const CITIES=L(`Karachi|Karachi
Lahore|Lahore
Islamabad city|Islamabad
Rawalpindi|Rawalpindi
Peshawar|Peshawar
Quetta|Quetta
Faisalabad|Faisalabad
Multan|Multan`);
/* The yardstick for a country: studies of the same topic that name any of these 40 countries, a mix of incomes and
   continents. Reviews and laboratory work seldom name a country, so counting the whole world would make them look rare everywhere. */
const YARD="China,India,United States,United Kingdom,Brazil,Iran,Turkey,Nigeria,Ethiopia,South Africa,Kenya,Uganda,Tanzania,Ghana,Egypt,Saudi Arabia,Bangladesh,Nepal,Sri Lanka,Pakistan,Indonesia,Malaysia,Thailand,Vietnam,Philippines,Japan,South Korea,Taiwan,Australia,Canada,Mexico,Colombia,Peru,Germany,France,Italy,Spain,Netherlands,Sweden,Iraq".split(",");
const yardItem=places=>{const l=YARD.map(n=>COUNTRY.get(n)),all=[...l,...places];return {l:"yardstick",w:[...new Set([...YARD,...places.flatMap(x=>x.a&&x.a.length?x.a:x.w)])],m:[...new Set(all.flatMap(x=>x.m))],p:[],a:[]};};
/* One place: a country, or a region or city inside it. A region's name must appear together with its country, because many names are used twice. */
const COUNTRY=new Map(COUNTRIES.map(c=>[c.l,c]));
const HEADS=new Set(COUNTRIES.flatMap(c=>c.m));
const ALONE=new Set(["United States","United Kingdom","India","Canada","Australia","China","Brazil"]); // papers often name their regions without the country
const TWICE=(()=>{const n=new Map();REGIONS.forEach(l=>l.forEach(r=>n.set(r,(n.get(r)||0)+1)));return n;})();
const PLAIN=/^(north|south|east|west|central|capital|northern|southern|eastern|western|upper|lower|new|federal|state|distrito|island|coast|bath|reading|victoria|washington|georgia|essex|kent|down|angus|moray|falkirk|merton|sutton|hull|derby|bury|sandwell|ontario)\b/i;
const placeMemo=new Map();
function placeItem(p){
  if(!p||!p.c||!COUNTRY.has(p.c))return null;if(!p.r)return COUNTRY.get(p.c);
  const k=p.c+"|"+p.r;if(placeMemo.has(k))return placeMemo.get(k);
  const known=p.c==="Pakistan"&&PAKISTAN.concat(CITIES).find(x=>x.l===p.r||x.l===p.r+" city"),c=COUNTRY.get(p.c);let it;
  if(known)it=known;
  else{const alone=(TOWNS[p.c]||[]).includes(p.r)||ALONE.has(p.c)&&(TWICE.get(p.r)||0)<2&&!PLAIN.test(p.r)&&p.r.length>4;it={l:p.r+", "+p.c,w:[p.r],m:[],p:[],a:alone?[]:[...(UNSAFE.has(p.c)?[]:[p.c]),...c.w.filter(w=>!(TOWNS[p.c]||[]).includes(w))].filter((x,n,a)=>a.indexOf(x)===n)};}
  placeMemo.set(k,it);return it;
}
const regionsOf=c=>REGIONS.get(c)||[];
const citiesOf=c=>(TOWNS[c]||[]).filter(x=>!regionsOf(c).includes(x));
const DESIGN=L(`Randomized trials|randomized;randomised;randomly assigned||Randomized Controlled Trial
Cohort studies|cohort;longitudinal;prospective study;follow-up study|Cohort Studies[mh:noexp];Longitudinal Studies[mh:noexp];Prospective Studies[mh:noexp]
Cross-sectional surveys|cross-sectional;cross sectional|Cross-Sectional Studies[mh]
Case-control studies|case-control;case control|Case-Control Studies[mh:noexp]
Qualitative studies|qualitative;focus group;focus groups;in-depth interviews|Qualitative Research[mh]
Mixed-methods studies|mixed methods;mixed-methods;mixed method
Systematic reviews|systematic review;meta-analysis||Systematic Review;Meta-Analysis
Scoping reviews|scoping review||Scoping Review
Cost studies|cost-effectiveness;cost effectiveness;economic evaluation;cost-benefit|Cost-Benefit Analysis[mh]
Implementation studies|implementation science;implementation study;implementation research;scale-up;scaling up|Implementation Science[mh]
Quasi-experimental studies|quasi-experimental;interrupted time series;difference-in-differences;natural experiment
Modelling studies|modelling study;modeling study;mathematical model;simulation model
Case reports|case report;case series||Case Reports`);
const PEOPLE=L(`Newborns|newborn;newborns;neonatal;neonates|Infant, Newborn
Children under 5|under-five;under five;under-5;infants;preschool children;toddlers|Infant;Child, Preschool
School-age children|school children;schoolchildren;school-age;children|Child
Adolescents|adolescent;adolescents;youth;teenagers;young people;~adolescence;~teenage;~young adults|Adolescent
University students|university students;college students;undergraduates;~medical students
Adults|adults|Adult
Older adults|older adults;older people;elderly;geriatric;~older persons;~older patients;~ageing;~aging|Aged
Pregnant women|pregnant;pregnancy;antenatal;prenatal;~gestational;~gestation;~~maternal;~~perinatal;~pregnancies;~expectant mothers;~~obstetric|Pregnancy
New mothers|postpartum;postnatal;breastfeeding|Postpartum Period
Women|women;females|Women
Men|men;males|Men
Refugees and displaced people|refugees;refugee;internally displaced;asylum seekers|Refugees
Migrants|migrants;immigrants|Transients and Migrants
Rural communities|rural;~remote areas|Rural Population
People in urban slums|slum;slums;informal settlement;informal settlements;urban poor|Poverty Areas
Health workers|health workers;healthcare workers;health personnel;~nurses;~physicians;~health care workers;~health professionals;~healthcare providers;~healthcare personnel;~medical staff;~hospital staff;~doctors;~surgeons;~dentists;~medical personnel;~hospital personnel;~health care personnel;~health care providers;~health care professionals|Health Personnel
Community health workers|community health workers;lady health workers|Community Health Workers
Teachers|teachers;school staff|School Teachers
People with disabilities|disability;disabilities;disabled|Persons with Disabilities
Caregivers|caregivers;carers|Caregivers`);
const MENTAL=L(`Depression|depression;depressive;~~depressed|Depression;Depressive Disorder
Anxiety|anxiety;~anxious;~panic disorder;~phobia;~obsessive-compulsive|Anxiety;Anxiety Disorders
Suicide and self-harm|suicide;suicidal;self-harm;~suicidality;~self-injury;~self-injurious;~self-poisoning;~self-immolation|Suicide;Self-Injurious Behavior
Substance use|substance use;substance abuse;drug use;~alcohol use;~addiction;~illicit drug;~drug abuse;~substance use disorder;~opioid;~injection drug;~inject drugs;~injecting drug;~drug users;~heroin;~alcoholism;~drug dependence;~drug misuse;~substance misuse;~cannabis;~marijuana;~cocaine;~methamphetamine|Substance-Related Disorders
Trauma and PTSD|PTSD;post-traumatic stress;posttraumatic stress|Stress Disorders, Post-Traumatic
Psychosis|psychosis;psychotic;~schizophrenia;~psychoses;~schizoaffective|Psychotic Disorders
Autism|autism;autistic|Autism Spectrum Disorder
ADHD|ADHD;attention deficit|Attention Deficit Disorder with Hyperactivity
Eating disorders|eating disorder;eating disorders;~anorexia;~bulimia|Feeding and Eating Disorders
Stigma|stigma;~stigmatization;~stigmatized|Social Stigma
Help-seeking|help-seeking;help seeking|Help-Seeking Behavior
Stress and burnout|burnout;psychological stress;~occupational stress;~work stress;~emotional exhaustion;~perceived stress;~emotional stress;~job stress;~compassion fatigue|Burnout, Professional;Stress, Psychological`);
const MATERNAL=L(`Preterm birth|preterm;premature birth|Premature Birth
Stillbirth|stillbirth;stillbirths|Stillbirth
Low birth weight|low birth weight;low birthweight|Infant, Low Birth Weight
Pre-eclampsia|preeclampsia;pre-eclampsia;~gestational hypertension;~eclampsia;~hypertensive disorders of pregnancy|Pre-Eclampsia
Gestational diabetes|gestational diabetes|Diabetes, Gestational
Anaemia|anemia;anaemia;~anemic;~anaemic;~~iron deficiency;~iron-deficient;~~hemoglobin;~~haemoglobin|Anemia
Stunting and wasting|stunting;stunted;wasting;undernutrition;malnutrition;~malnourished;~undernourished;~underweight;~~nutritional status;~nutritional deficiency;~nutritional deficiencies;~micronutrient deficiency;~vitamin deficiency;~kwashiorkor;~thinness;~~nutritional|Malnutrition
Maternal deaths|maternal mortality;maternal death;maternal deaths|Maternal Mortality
Newborn deaths|neonatal mortality;~infant mortality;~perinatal mortality;~neonatal deaths;~infant deaths|Infant Mortality
Family planning|family planning;contraception;contraceptive;~birth spacing;~~unmet need;~birth control;~intrauterine device|Contraception;Family Planning Services
Caesarean birth|cesarean;caesarean;~c-section|Cesarean Section
Breastfeeding|breastfeeding;breast feeding;~breastfed;~breast milk;~lactation;~breast-feeding|Breast Feeding`);
const DISEASE=L(`Diabetes|diabetes;diabetic;~T2DM;~hyperglycemia;~hyperglycaemia;~glycemic control;~glycaemic control|Diabetes Mellitus
High blood pressure|hypertension;high blood pressure;~hypertensive;~raised blood pressure;~elevated blood pressure;~~blood pressure;~antihypertensive|Hypertension
Heart disease|cardiovascular disease;heart disease;~cardiovascular;~~cardiac;~~coronary;~myocardial infarction;~heart failure;~heart attack;~ischemic heart;~ischaemic heart;~atherosclerosis;~arrhythmia;~atrial fibrillation;~angina;~cardiomyopathy;~vascular disease|Cardiovascular Diseases
Stroke|stroke;~cerebrovascular;~cerebral infarction;~brain infarction;~intracerebral hemorrhage|Stroke
Cancer|cancer;neoplasm;tumour;tumor;~carcinoma;~malignancy;~malignancies;~leukemia;~leukaemia;~lymphoma;~oncology|Neoplasms
Asthma|asthma;~asthmatic;~wheeze;~wheezing|Asthma
COPD|COPD;chronic obstructive pulmonary;~chronic bronchitis;~emphysema|Pulmonary Disease, Chronic Obstructive
Obesity|obesity;overweight;~obese;~adiposity;~~body mass index|Obesity
Kidney disease|kidney disease;renal disease;~kidney failure;~renal failure;~kidney injury;~~renal;~nephropathy;~dialysis;~glomerulonephritis;~~albuminuria;~~proteinuria;~CKD;~~glomerular|Kidney Diseases
Tuberculosis|tuberculosis;~MDR-TB;~tuberculous|Tuberculosis
HIV|HIV;AIDS;~antiretroviral|HIV Infections
Malaria|malaria;~plasmodium|Malaria
Dengue|dengue|Dengue
Hepatitis|viral hepatitis;~hepatitis B;~hepatitis C;~hepatitis E;~HBV;~HCV|Hepatitis, Viral, Human
Polio|polio;poliomyelitis;~poliovirus|Poliomyelitis
Measles|measles|Measles
COVID-19|COVID-19;SARS-CoV-2;~COVID;~coronavirus disease|COVID-19
Diarrhoea|diarrhea;diarrhoea;~diarrheal;~diarrhoeal;~gastroenteritis;~cholera;~rotavirus|Diarrhea
Pneumonia|pneumonia;~~respiratory infection;~~respiratory infections;~~lower respiratory;~bronchopneumonia;~pneumonitis|Pneumonia
Antibiotic resistance|antimicrobial resistance;antibiotic resistance;~drug-resistant;~drug resistance;~antibiotic-resistant;~antimicrobial-resistant;~multidrug-resistant;~multidrug resistance;~resistance genes;~resistant bacteria;~ESBL;~extended-spectrum;~carbapenem-resistant;~colistin resistance;~MRSA;~methicillin-resistant;~vancomycin-resistant;~beta-lactamase;~antimicrobial susceptibility;~antibiotic susceptibility|Drug Resistance, Microbial
Respiratory disease|respiratory disease;respiratory illness;lung disease;respiratory health;respiratory problem;breathing problem;~asthma;~COPD;~chronic obstructive pulmonary;~pneumonia;~bronchitis;~bronchiolitis;~respiratory infection;~respiratory tract infection;~respiratory symptom;~respiratory morbidity;~lung function;~pulmonary function;~wheeze;~pulmonary disease|Respiratory Tract Diseases
Long-term illness|noncommunicable disease;non-communicable disease;chronic disease;chronic illness;~NCDs;~multimorbidity;~diabetes;~hypertension;~cardiovascular disease|Noncommunicable Diseases;Chronic Disease
Zoonotic disease|zoonosis;zoonoses;zoonotic;zoonotic disease;one health;~brucellosis;~leptospirosis;~rabies;~anthrax;~avian influenza;~Q fever;~Crimean-Congo|Zoonoses;One Health
Mosquito-borne disease|mosquito-borne;vector-borne;vector-borne disease;~arbovirus;~dengue;~malaria;~chikungunya;~zika;~leishmaniasis|Vector Borne Diseases
Foodborne disease|foodborne;food-borne;food safety;food poisoning;~food contamination;~foodborne pathogen;~aflatoxin|Foodborne Diseases;Food Safety
Rabies|rabies;~dog bite;~animal bite|Rabies
Skin disease|skin disease;~dermatitis;~eczema;~scabies;~psoriasis;~fungal infection|Skin Diseases
Eye disease|eye disease;visual impairment;vision loss;blindness;~cataract;~glaucoma;~trachoma;~refractive error;~retinopathy|Eye Diseases
Oral health|oral health;dental health;~dental caries;~tooth decay;~periodontal;~periodontitis;~oral hygiene;~tooth loss;~gingivitis;~~dental|Oral Health;Tooth Diseases
Injuries|injury;injuries;~burns;~falls;~drowning;~road traffic;~trauma;~fracture;~wounds|Wounds and Injuries
Dementia|dementia;~alzheimer;~cognitive decline;~cognitive impairment;~memory impairment|Dementia
Epilepsy|epilepsy;~epileptic;~seizures|Epilepsy
Thalassaemia|thalassemia;thalassaemia;~hemoglobinopathy;~haemoglobinopathy|Thalassemia`);
const ENVIRON=L(`Air pollution|air pollution;smog;particulate matter;PM2.5;air quality;~PM10;~air pollutant;~ambient air;~nitrogen dioxide;~sulfur dioxide;~ozone;~polluted air;~traffic-related;~diesel exhaust;~household air pollution;~indoor air;~airborne particles;~black carbon;~vehicle emissions|Air Pollution
Indoor smoke|household air pollution;indoor air pollution;biomass fuel;cooking smoke;~biomass smoke;~solid fuel;~cookstove;~clean cooking;~indoor smoke;~indoor air quality|Air Pollution, Indoor
Extreme heat|extreme heat;heatwave;heat wave;~~high temperature;heat exposure;heat stress;~heat-related;~hot weather;~~ambient temperature;~~high temperatures;~heat stroke;~heat exhaustion;~heat illness;~hyperthermia|Extreme Heat;Heat Stress Disorders
Climate change|climate change;global warming;climate crisis;~climate variability;~extreme weather|Climate Change
Floods|flood;floods;flooding|Floods
Unsafe water|drinking water;water quality;unsafe water;water contamination;~contaminated water;~waterborne;~water supply;~groundwater;~well water;~potable water;~tap water;~household water|Drinking Water
Sanitation and hygiene|sanitation;hygiene;~handwashing;~hand washing;~open defecation;~latrine;~toilet;~sewage;~hand hygiene|Sanitation;Hygiene
Lead exposure|lead exposure;lead poisoning;blood lead;~lead toxicity;~lead levels;~plumbism|Lead Poisoning
Pesticides|pesticide;pesticides;~insecticide;~organophosphate;~herbicide;~organochlorine;~paraquat;~carbamate;~glyphosate|Pesticides
Noise|noise exposure;traffic noise;environmental noise;~noise pollution;~occupational noise;~noise-induced;~~noise|Noise
Green space|green space;green spaces;greenness;urban parks;~urban green;~greenery;~tree cover|Parks, Recreational
Solid waste|solid waste;waste management;landfill;~medical waste;~e-waste;~garbage;~hazardous waste;~recycling;~incineration|Waste Management
Plastics|microplastics;microplastic;plastic pollution|Microplastics
Tobacco|smoking;tobacco;~cigarette;~smokers;~nicotine;~waterpipe|Tobacco Use;Smoking`);
const ACTION=L(`Vaccination|vaccination;immunization;immunisation;vaccine;~vaccinated;~unvaccinated;~immunized|Vaccination;Immunization Programs
Digital health and apps|digital health;mHealth;mobile health;telemedicine;telehealth;~eHealth;~teleconsultation;~telemonitoring;~remote monitoring;~telecare;~mobile app;~smartphone app;~text messaging|Telemedicine
School programmes|school-based;school based|School Health Services
Community programmes|community-based;community based|Community Health Services
Talking therapies|psychotherapy;cognitive behavioural;cognitive behavioral;counselling;counseling;~behavior therapy;~behaviour therapy;~psychological intervention|Psychotherapy
Peer support|peer support;peer-led;lay health worker|Peer Group
Health education|health education;health literacy;awareness campaign|Health Education
Nutrition support|nutrition intervention;supplementation;food fortification|Dietary Supplements
Physical activity|physical activity;exercise;~sedentary;~physical inactivity;~physical fitness;~exercise training;~walking;~resistance training|Exercise
Cash support|cash transfer;cash transfers;financial incentives
Screening|screening;~early detection;~mammography|Mass Screening;Early Detection of Cancer
Policy and law|health policy;policy analysis;legislation;regulation;governance;policymakers;policy makers;national policy|Health Policy[mh]
Training health staff|capacity building;training programme;training program|Inservice Training
Artificial intelligence|artificial intelligence;machine learning;deep learning|Artificial Intelligence`);
/* Everyday words, with the words researchers use for the same thing. Used to understand what people type. */
const LAY=L(`doctors|doctor;physician;medical officer;general practitioner;medical graduate;~medical resident;~surgeon;~clinician;~medical practitioner|Physicians
early career|early career;early-career;junior doctor;young doctor;resident doctor;house officer;medical graduate;medical student;trainee
brain drain|brain drain;physician migration;health worker migration;migration of health;emigration;intention to migrate;human capital flight;medical migration|Brain Drain;Emigration and Immigration
nurses|nurse;~nursing staff;~nursing workforce;~midwives;~nursing personnel;~~nursing|Nurses
health workers|health worker;healthcare worker;health care worker;health personnel;health workforce;healthcare provider;~healthcare personnel;~medical staff;~hospital staff;~nurse;~physician;~doctor;~surgeon;~dentist;~medical personnel;~hospital personnel;~health care personnel;~health professional|Health Personnel;Health Workforce
community health workers|community health worker;lady health worker;lay health worker|Community Health Workers
job satisfaction|job satisfaction;work satisfaction;workplace satisfaction|Job Satisfaction
salary|salary;salaries;remuneration;wages;pay satisfaction|Salaries and Fringe Benefits
migration|migration;emigration;immigration;migrant|Emigration and Immigration
unemployment|unemployment;unemployed;joblessness|Unemployment
poverty|poverty;poor households;low-income;~low income;~~socioeconomic status;~deprivation;~deprived;~disadvantaged;~impoverished;~poor people;~homeless;~~socioeconomic;~~socio-economic|Poverty
hospitals|hospital;tertiary care;secondary care|Hospitals
primary care|primary care;primary health care;primary healthcare;basic health unit|Primary Health Care
medical education|medical education;medical school;residency training;medical curriculum|Education, Medical
smoking|smoking;tobacco;cigarette|Smoking
vaping|vaping;e-cigarette;electronic cigarette|Vaping
drug use|drug use;substance use;drug abuse;~addiction;~substance abuse;~illicit drug;~substance use disorder;~opioid;~injection drug;~inject drugs;~injecting drug;~drug users;~heroin;~cocaine|Substance-Related Disorders
sleep|sleep;~insomnia;~sleep quality;~sleep duration;~sleep disturbance;~sleepiness|Sleep;Sleep Wake Disorders
screen time|screen time;smartphone use;digital media use;media use|Screen Time
social media|social media;~facebook;~instagram;~tiktok|Social Media
gaming|video game;online gaming;internet gaming;~gaming;~video gaming;~computer game;~esports|Video Games
bullying|bullying;cyberbullying;peer victimization|Bullying
domestic violence|domestic violence;intimate partner violence;spousal violence;~partner violence;~partner abuse;~domestic abuse;~spouse abuse;~abused women;~violence against women;~~physical abuse;~battered women;~family violence;~marital violence|Domestic Violence;Intimate Partner Violence
child marriage|child marriage;early marriage;adolescent marriage|Marriage
road accidents|road traffic accident;road accident;road traffic injury;traffic accident;road crash;~traffic injuries;~traffic crash;~motor vehicle;~road safety;~drunk driving;~car crash;~traffic crashes;~traffic collision;~traffic fatalities;~car accident;~vehicle crash;~driving under the influence;~drink driving;~~drivers|Accidents, Traffic
heart attack|myocardial infarction;heart attack;acute coronary syndrome|Myocardial Infarction
sugar|diabetes;diabetic;blood sugar|Diabetes Mellitus
blood pressure|blood pressure;~hypertension;~hypertensive;~systolic|Blood Pressure;Hypertension
fever|fever;febrile|Fever
flu|influenza;flu|Influenza, Human
typhoid|typhoid;enteric fever;salmonella typhi|Typhoid Fever
hepatitis|hepatitis;~HBV;~HCV|Hepatitis
kidney failure|kidney failure;renal failure;~chronic kidney disease;~end-stage renal;~end-stage kidney;~renal insufficiency;~kidney injury;~CKD|Renal Insufficiency
medicines|medicine use;medication;drug access;essential medicines|Drugs, Essential
antibiotics|antibiotic;antimicrobial;~antibacterial|Anti-Bacterial Agents
out-of-pocket costs|out-of-pocket;catastrophic health expenditure;health expenditure|Health Expenditures
health insurance|health insurance;social health protection;~insurance coverage;~uninsured;~medicaid;~Sehat Sahulat;~~universal health coverage|Insurance, Health
climate|climate change;climate;global warming;~weather;~rainfall;~seasonality;~meteorological;~humidity;~~temperature|Climate Change;Climate
water|drinking water;water quality;safe water|Drinking Water
toilets|sanitation;latrine;open defecation|Sanitation
food insecurity|food insecurity;food security;hunger|Food Insecurity
junk food|fast food;ultra-processed;junk food;sugar-sweetened|Fast Foods
exercise|physical activity;exercise;sedentary;~exercise training;~walking;~resistance training;~physical inactivity;~physical fitness|Exercise
women's health|women's health;reproductive health;maternal health|Women's Health
periods|menstruation;menstrual hygiene;menstrual health|Menstruation
miscarriage|miscarriage;spontaneous abortion;pregnancy loss|Abortion, Spontaneous
misinformation|misinformation;disinformation;infodemic;rumours|Misinformation
self-medication|self-medication;self medication;over-the-counter|Self Medication
waste|solid waste;~medical waste;waste management;landfill|Waste Management
poultry|poultry;chicken;broiler;laying hens;~avian;~poultry farm;~backyard flock|Poultry;Chickens
livestock|livestock;cattle;farm animals;~cow;~buffalo;~goat;~sheep;~dairy;~veterinary|Livestock;Cattle
farmers|farmer;farm worker;agricultural worker;~farmworker|Farmers
dietary sugar|dietary sugar;sugar intake;sugar consumption;~sucrose;~added sugar;~free sugars;~sugars;~sugar-sweetened|Dietary Sugars;Dietary Sucrose
alcohol|alcohol;alcohol use;alcohol drinking;alcohol consumption;~alcoholism;~alcoholic;~drinking behavior;~binge drinking|Alcohol Drinking;Alcohol-Related Disorders
sugary drinks|sugary drink;sugar-sweetened beverage;sugar-sweetened drink;soft drink;fizzy drink;~soda;~sweetened beverages|Sugar-Sweetened Beverages
bed nets|bed net;bednet;mosquito net;~insecticide-treated net;~treated nets;~ITN;~LLIN|Insecticide-Treated Bednets;Mosquito Nets
mortality|mortality;death;~fatality|Mortality
zero dose|zero-dose;zero dose;unvaccinated children;missed vaccination;~incomplete vaccination;~incomplete immunization;~under-immunized;~~vaccination coverage;~~immunization coverage|Vaccination Coverage
quality of life|quality of life;~HRQoL;~~well-being;~~wellbeing|Quality of Life
antenatal care|antenatal care;prenatal care;~antenatal visit|Prenatal Care
treatment adherence|treatment adherence;medication adherence;medication compliance;treatment compliance;adherence to treatment;adherence to medication;~non-adherence;~nonadherence;~noncompliance;~non-compliance;~adherence|Medication Adherence;Patient Compliance;Treatment Adherence and Compliance
maternal health|maternal health;~maternal mortality;~maternal morbidity;~antenatal care;~pregnancy complications;~~obstetric|Maternal Health
health system|health system;health systems;~healthcare system;~health system strengthening|Delivery of Health Care
loneliness|loneliness;social isolation|Loneliness;Social Isolation
diet|diet;dietary;~eating habits;~food intake;~~nutrition|Diet
gender-based violence|gender-based violence;violence against women;~intimate partner violence;~domestic violence;~sexual violence|Gender-Based Violence
kidney stones|kidney stone;renal stone;nephrolithiasis;urolithiasis;renal calculi;kidney calculi;~urinary stone;~urinary calculi|Kidney Calculi;Urolithiasis
eczema|eczema;atopic dermatitis;atopic eczema|Dermatitis, Atopic;Eczema
wound infection|wound infection;surgical site infection;postoperative infection;post-operative infection|Surgical Wound Infection;Wound Infection
mosquito control|mosquito control;vector control;larvicide;larval control;~indoor residual spraying;~insecticide spraying;~fogging;~wolbachia;~~insecticide resistance;~~aedes aegypti|Mosquito Control
hearing loss|hearing loss;hearing impairment;deafness;~hearing threshold;~threshold shift;~ototoxicity;~~hearing|Hearing Loss
smoking cessation|smoking cessation;tobacco cessation;quit smoking;stop smoking;~quitting smoking;~nicotine replacement;~varenicline|Smoking Cessation
cervical cancer|cervical cancer;cervical carcinoma;cancer of the cervix;~cervical intraepithelial;~cervical dysplasia;~cervical neoplasia;~cervical lesions|Uterine Cervical Neoplasms
breast cancer|breast cancer;breast carcinoma;breast tumour;breast tumor;~mammary carcinoma|Breast Neoplasms
lung cancer|lung cancer;lung carcinoma;lung tumour;lung tumor;~NSCLC;~mesothelioma|Lung Neoplasms
back pain|back pain;low back pain;lumbago;~musculoskeletal pain;~~musculoskeletal|Back Pain
head injury|head injury;head injuries;brain injury;head trauma;~brain injuries;~concussion;~skull fracture|Craniocerebral Trauma
helmets|helmet;~headgear;~head protection|Head Protective Devices
osteoporosis|osteoporosis;~osteoporotic;~osteopenia;~bone mineral density;~bone density;~bone loss|Osteoporosis
HIV testing|HIV testing;HIV test;HIV screening;HIV counselling;HIV counseling;~HIV self-testing|HIV Testing
postpartum depression|postpartum depression;postnatal depression;perinatal depression;~maternal depression;~puerperal depression|Depression, Postpartum
teenage pregnancy|teenage pregnancy;adolescent pregnancy;~pregnant adolescents;~teenage mothers;~adolescent mothers;~early childbearing|Pregnancy in Adolescence
vaccine hesitancy|vaccine hesitancy;vaccination hesitancy;vaccine refusal;vaccine acceptance;~vaccine confidence;~immunization refusal;~vaccination refusal;~~vaccine uptake|Vaccination Hesitancy;Vaccination Refusal
cholera|cholera;~vibrio cholerae|Cholera
snakebite|snakebite;snake bite;envenomation;~antivenom|Snake Bites
hand washing|hand washing;handwashing;hand hygiene;hand disinfection;~hand sanitizer;~handrub;~hand rub|Hand Disinfection;Hand Hygiene
worms|intestinal worms;helminth;helminthiasis;soil-transmitted;~ascaris;~hookworm;~trichuris;~schistosomiasis;~deworming;~roundworm;~filariasis|Helminthiasis
food allergy|food allergy;food hypersensitivity;~peanut allergy;~milk allergy;~egg allergy;~food-allergic;~food sensitization|Food Hypersensitivity
prisoners|prisoner;prison;inmate;incarcerated;~jail;~incarceration;~detainee;~custody;~offenders|Prisoners
shift work|shift work;night shift;night work;shiftwork;~rotating shift;~shift workers;~~work schedule|Shift Work Schedule
liver disease|liver disease;cirrhosis;~fatty liver;~liver injury;~liver fibrosis;~hepatocellular;~~hepatic|Liver Diseases`);
/* What a study on any topic could look at. Each is compared with how often it is studied elsewhere. "{t}" is the topic, "{in}" the place. */
const PROBES=L(`Trials|randomized;randomised;randomly assigned;randomly allocated;clinical trial;controlled trial||Randomized Controlled Trial
Follow-up over time|cohort;longitudinal;prospective study;follow-up study;panel study|Cohort Studies[mh:noexp];Longitudinal Studies[mh:noexp];Prospective Studies[mh:noexp]
People's experiences|qualitative;focus group;focus groups;in-depth interviews;semi-structured interviews;key informant interviews;lived experience;thematic analysis|Qualitative Research[mh]
Causes and risk factors|risk factor;risk factors;determinants;predictors;associated factors;factors associated with|Risk Factors[mh]
Children and teenagers|child;children;adolescent;adolescents;teenagers;paediatric;pediatric;infants;schoolchildren
Older people|older adults;older people;older persons;elderly;ageing;aging;geriatric
Women and men compared|gender differences;gender difference;sex differences;sex difference;gender inequality;gender gap;female gender;gender disparities;males and females;men and women|Sex Factors[mh]
Rural and low-income groups|rural;slum;slums;low-income;poverty;underserved;marginalized;disadvantaged;informal settlements|Rural Population[mh];Poverty[mh]
Costs|cost-effectiveness;cost effectiveness;economic evaluation;economic burden;cost analysis;cost of illness;healthcare costs;health care costs;out-of-pocket;health expenditure|Costs and Cost Analysis[mh]
Policy and law|health policy;policy analysis;legislation;regulation;governance;policymakers|Health Policy[mh]
Putting it into practice|implementation science;implementation study;implementation research;barriers and facilitators;scale-up;scaling up;feasibility|Implementation Science[mh]
AI and digital tools|artificial intelligence;machine learning;deep learning;neural network;digital health;mHealth;mobile health;mobile phone;smartphone;telemedicine;telehealth|Artificial Intelligence[mh];Telemedicine[mh]
Climate and environment|climate change;air pollution;air quality;extreme heat;heatwave;environmental exposure;environmental factors;flood;floods;drought|Climate Change[mh];Air Pollution[mh]
Reviews of the evidence|systematic review;meta-analysis;scoping review;literature review||Systematic Review;Meta-Analysis`);
const PROBE_TEXT={
"Trials":["Has a solution been tested fairly, in a randomized trial?","Which interventions make a difference to {t}{in}, compared with usual practice in a randomized trial?"],
"Follow-up over time":["Studies that follow the same people for months or years.","How does {t}{in} change over time, and what predicts it?"],
"People's experiences":["Interviews and focus groups with the people affected.","How do the people affected describe their experience of {t}{in}?"],
"Causes and risk factors":["What makes it more likely or worse.","Which factors are most strongly linked to {t}{in}?"],
"Children and teenagers":["Studies that cover the young.","What does {t}{in} look like among children and teenagers?"],
"Older people":["Studies that cover people in later life.","What does {t}{in} look like among older people?"],
"Women and men compared":["Whether it differs by sex or gender.","How does {t}{in} differ between women and men, and why?"],
"Rural and low-income groups":["People who are often left out of studies.","How does {t}{in} affect rural and low-income communities?"],
"Costs":["What it costs, and what gives good value.","What does {t}{in} cost families and the health system, and which responses are good value?"],
"Policy and law":["Rules, plans and how they are carried out.","Which policies shape {t}{in}, and are they working?"],
"Putting it into practice":["Getting proven solutions used in real services.","What helps or blocks the use of proven responses to {t}{in}?"],
"AI and digital tools":["Machine learning, apps and remote care.","Can AI or digital tools help predict or manage {t}{in}?"],
"Climate and environment":["Heat, air, floods and surroundings.","How are heat, air quality and other environmental conditions linked to {t}{in}?"],
"Reviews of the evidence":["Studies that bring all the others together.","What does the existing evidence on {t}{in} show when it is brought together in a systematic review?"]};
const yr=(a,b)=>({l:a===b?String(a):`${a} to ${b}`,w:[],m:[],p:[],a:[],y:[a,b]});
const NOW=new Date().getFullYear();
const YEARS=[yr(1990,1999),yr(2000,2009),yr(2010,2014),yr(2015,2019),yr(2020,2022),yr(2023,NOW)];
const by=(list,names)=>names.split(",").map(n=>list.find(x=>x.l===n.trim())).filter(Boolean);
const GROUPS=[
 {id:"places",name:"Places",one:"place",items:[...PAKISTAN,...COUNTRIES,...CITIES],hint:"Type to find any country",sets:[
   ["South Asia",by(COUNTRIES,"Pakistan,India,Bangladesh,Nepal,Sri Lanka,Afghanistan")],["Pakistan's provinces",PAKISTAN],["Pakistan's cities",CITIES],
   ["Southeast Asia",by(COUNTRIES,"Indonesia,Philippines,Vietnam,Thailand,Malaysia,Myanmar,Cambodia")],["Middle East",by(COUNTRIES,"Iran,Iraq,Saudi Arabia,Jordan,Lebanon,Yemen,Egypt,Turkey")],
   ["Sub-Saharan Africa",by(COUNTRIES,"Nigeria,Ethiopia,Kenya,Uganda,Tanzania,Ghana,South Africa,Malawi")],["Latin America",by(COUNTRIES,"Brazil,Mexico,Colombia,Peru,Argentina,Chile")],
   ["Large lower-income countries",by(COUNTRIES,"Pakistan,India,Bangladesh,Nigeria,Ethiopia,DR Congo,Indonesia,Kenya")]]},
 {id:"design",name:"Study types",one:"study type",items:DESIGN,sets:[["Main study types",by(DESIGN,"Randomized trials,Cohort studies,Cross-sectional surveys,Qualitative studies,Systematic reviews,Cost studies,Implementation studies")],["All study types",DESIGN.slice(0,12)]]},
 {id:"people",name:"People",one:"group of people",items:PEOPLE,sets:[["Life stages",by(PEOPLE,"Newborns,Children under 5,School-age children,Adolescents,Adults,Older adults,Pregnant women")],["Often left out",by(PEOPLE,"Refugees and displaced people,Migrants,Rural communities,People in urban slums,People with disabilities,Older adults")]]},
 {id:"health",name:"Health problems",one:"health problem",items:[...DISEASE,...MENTAL,...MATERNAL],hint:"Type to find a condition",sets:[["Mental health",MENTAL.slice(0,8)],["Mothers and babies",MATERNAL.slice(0,8)],["Long-term illnesses",DISEASE.slice(0,8)],["Infections",DISEASE.slice(9,17)]]},
 {id:"environment",name:"Environment",one:"exposure",items:ENVIRON,sets:[["Environmental risks",ENVIRON.slice(0,8)],["City living",by(ENVIRON,"Air pollution,Extreme heat,Noise,Green space,Solid waste,Unsafe water,Sanitation and hygiene")]]},
 {id:"action",name:"Solutions",one:"solution",items:ACTION,sets:[["Common solutions",ACTION.slice(0,8)]]},
 {id:"years",name:"Years",one:"time period",items:YEARS,sets:[["Since 2000",YEARS.slice(1)],["Each recent year",Array.from({length:8},(_,i)=>yr(NOW-7+i,NOW-7+i))]]}
];
const own=(l,w,m,a)=>({l,w,m:m||[],p:[],a:a||[]});
const YOUTH=by(PEOPLE,"Adolescents")[0], PREG=by(PEOPLE,"Pregnant women")[0];
const EXAMPLES=[
 {t:"Youth mental health",c:[own("",["mental health","mental illness","mental disorder","depression","depressive","anxiety","psychological distress","psychiatric","suicidal"],["Mental Health","Mental Disorders"]),YOUTH]},
 {t:"Heat and pregnancy",c:[by(ENVIRON,"Extreme heat")[0],PREG]},
 {t:"Air pollution and child health",c:[by(ENVIRON,"Air pollution")[0],own("",["children","child","infants","paediatric","pediatric","schoolchildren","under-five"],["Child","Infant"])]},
 {t:"Children who miss vaccines",c:[own("",["zero-dose","missed vaccination","incomplete vaccination","incomplete immunization","vaccination coverage","immunization coverage","vaccine hesitancy"],["Vaccination Coverage","Vaccination Hesitancy"]),own("",["children","child","infants"],["Child","Infant"])]},
 {t:"Health in urban slums",c:[by(PEOPLE,"People in urban slums")[0]]},
 {t:"Maternal nutrition",c:[own("",["nutrition","diet","dietary","malnutrition"],["Diet","Maternal Nutritional Physiological Phenomena"]),{...PREG,w:["maternal",...PREG.w.filter(w=>w!=="maternal")],loose:["perinatal","obstetric"]}]},
 {t:"Climate change and health",c:[by(ENVIRON,"Climate change")[0],own("",["health","disease","mortality","morbidity"],["Public Health"])]},
 {t:"Antibiotic resistance",c:[by(DISEASE,"Antibiotic resistance")[0]]}
];
