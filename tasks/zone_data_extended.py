"""
TEVAGUARD — Zone Data Extended
Additional zones to ensure comprehensive coverage of all 54 African countries.
This file supplements zone_data.py and is imported by seed_zones.py.
"""

# ─────────────────────────────────────────────────────────────────────────────
# FISHING ZONES EXTRA — fills gaps: CAR, Eswatini, more lakes/rivers/coasts
# fmt: (name, country, lat, lon, radius_km, water_body, species)
# ─────────────────────────────────────────────────────────────────────────────
FISHING_ZONES_EXTRA = [
    # ── CENTRAL AFRICAN REPUBLIC ──
    ("CAR Ubangi River Fishery",               "Central African Republic",  4.36, 18.55, 80,  "Ubangi River",          "Tilapia, Catfish, Capitaine"),
    ("CAR Sangha River Zone",                  "Central African Republic",  2.20, 16.00, 60,  "Sangha River",          "Tilapia, Mboto, Catfish"),

    # ── ESWATINI ──
    ("Eswatini Usuthu River Fishery",          "Eswatini",                -26.50, 31.50, 40,  "Usuthu River",          "Tilapia, Catfish, Bass"),

    # ── BENIN (more zones) ──
    ("Benin Oueme River Fishery",              "Benin",                    7.00,  2.45, 60,   "Oueme River",           "Tilapia, Catfish, Mullet"),
    ("Benin Lake Nokoue Zone",                 "Benin",                    6.38,  2.47, 40,   "Lake Nokoue",           "Clarias, Tilapia, Shrimp"),

    # ── TOGO (more zones) ──
    ("Togo Mono River Fishery",                "Togo",                     7.00,  1.50, 50,   "Mono River",            "Tilapia, Catfish"),
    ("Togo Lake Togo Zone",                    "Togo",                     6.25,  1.30, 30,   "Lake Togo",             "Tilapia, Shrimp"),

    # ── ANGOLA (more inland) ──
    ("Angola Cuanza River Fishery",            "Angola",                  -9.70, 14.80, 80,   "Cuanza River",          "Tilapia, Catfish"),
    ("Angola Okavango Headwaters",             "Angola",                 -14.50, 19.50, 70,   "Okavango Upper",        "Tigerfish, Bream"),
    ("Angola Cunene River Zone",               "Angola",                 -17.00, 15.00, 60,   "Cunene River",          "Tilapia, Catfish, Bream"),

    # ── ERITREA ──
    ("Eritrea Red Sea Massawa Zone",           "Eritrea",                 15.61, 39.47, 90,   "Red Sea",               "Grouper, Snapper, Tuna"),
    ("Eritrea Dahlak Archipelago Zone",        "Eritrea",                 15.80, 40.20, 100,  "Red Sea",               "Lobster, Barracuda, Tuna"),

    # ── CAR / CAMEROON INLAND ──
    ("Cameroon Benoue River Zone",             "Cameroon",                 8.50, 13.50, 70,   "Benoue River",          "Capitaine, Tilapia, Catfish"),
    ("Cameroon Lake Chad Shore Zone",          "Cameroon",                12.30, 14.80, 60,   "Lake Chad",             "Tilapia, Catfish, Carp"),

    # ── DRC ADDITIONAL ──
    ("DRC Lualaba River Zone",                 "Democratic Republic of the Congo", -8.00, 26.00, 100, "Lualaba River", "Tilapia, Capitaine, Catfish"),
    ("DRC Kasai River Fishery",                "Democratic Republic of the Congo", -4.00, 19.00, 80,  "Kasai River",   "Tilapia, Catfish"),
    ("DRC Lake Upemba Fishery",                "Democratic Republic of the Congo", -8.50, 26.50, 70,  "Lake Upemba",   "Tilapia, Nile Perch"),
    ("DRC Lake Tumba Zone",                    "Democratic Republic of the Congo", -0.80, 18.00, 60,  "Lake Tumba",    "Tilapia, Catfish, Mboto"),

    # ── NIGERIA INLAND ──
    ("Nigeria Kainji Lake Fishery",            "Nigeria",                  9.80,  4.60, 100,  "Kainji Lake",           "Cappitaine, Tilapia, Catfish"),
    ("Nigeria Cross River Zone",               "Nigeria",                  5.00,  8.80, 60,   "Cross River",           "Catfish, Tilapia, Shrimp"),
    ("Nigeria Benue River Fishery",            "Nigeria",                  8.00,  8.50, 80,   "Benue River",           "Catfish, Tilapia"),

    # ── SUDAN ──
    ("Sudan Lake Nubia Zone",                  "Sudan",                   21.00, 31.00, 80,   "Lake Nubia",            "Nile Perch, Tilapia, Catfish"),
    ("Sudan Nile Main Fishery",                "Sudan",                   15.00, 32.50, 100,  "Nile River",            "Tilapia, Nile Perch, Catfish"),
    ("Sudan Dinder River Zone",                "Sudan",                   12.00, 34.50, 50,   "Dinder River",          "Tilapia, Catfish"),

    # ── SOUTH SUDAN (more) ──
    ("South Sudan Bahr el Ghazal Zone",        "South Sudan",              8.00, 28.00, 80,   "Bahr el Ghazal River",  "Tilapia, Catfish, Lungfish"),
    ("South Sudan Lake No Fishery",            "South Sudan",              9.40, 30.80, 60,   "Lake No",               "Tilapia, Nile Perch"),

    # ── ETHIOPIA (more) ──
    ("Ethiopia Lake Ziway Fishery",            "Ethiopia",                 7.90, 38.85, 50,   "Lake Ziway",            "Tilapia, Catfish"),
    ("Ethiopia Lake Hawassa Fishery",          "Ethiopia",                 7.06, 38.47, 40,   "Lake Hawassa",          "Tilapia, Catfish"),
    ("Ethiopia Lake Turkana (North)",          "Ethiopia",                 5.50, 36.00, 70,   "Lake Turkana North",    "Nile Perch, Tilapia"),
    ("Ethiopia Omo River Zone",                "Ethiopia",                 5.00, 36.20, 60,   "Omo River",             "Tilapia, Catfish, Barbus"),
    ("Ethiopia Afar Saline Lakes Zone",        "Ethiopia",                11.50, 40.50, 40,   "Afar Lakes",            "Spirulina, Tilapia"),

    # ── KENYA (more) ──
    ("Kenya Lake Baringo Fishery",             "Kenya",                    0.60, 36.10, 40,   "Lake Baringo",          "Tilapia, Catfish"),
    ("Kenya Lake Naivasha Zone",               "Kenya",                   -0.80, 36.40, 35,   "Lake Naivasha",         "Black Bass, Tilapia"),
    ("Kenya Tana River Fishery",               "Kenya",                   -2.00, 40.00, 60,   "Tana River",            "Tilapia, Catfish"),

    # ── TANZANIA (more) ──
    ("Tanzania Lake Eyasi Fishery",            "Tanzania",                -3.70, 35.00, 40,   "Lake Eyasi",            "Tilapia, Catfish"),
    ("Tanzania Pangani River Zone",            "Tanzania",                -5.45, 38.97, 50,   "Pangani River",         "Tilapia, Catfish"),
    ("Tanzania Rufiji River Fishery",          "Tanzania",                -7.80, 39.30, 70,   "Rufiji River",          "Tilapia, Catfish, Barramundi"),

    # ── MOZAMBIQUE (more) ──
    ("Mozambique Cahora Bassa Lake",           "Mozambique",             -15.56, 32.09, 100,  "Cahora Bassa",          "Kapenta, Tigerfish, Vundu"),
    ("Mozambique Zambezi River Zone",          "Mozambique",             -17.50, 35.00, 80,   "Zambezi River",         "Tigerfish, Bream, Catfish"),
    ("Mozambique Pemba Coastal Zone",          "Mozambique",             -12.97, 40.51, 80,   "Indian Ocean",          "Tuna, Marlin, Lobster"),

    # ── ZAMBIA (more) ──
    ("Zambia Bangweulu Wetlands",              "Zambia",                 -11.10, 29.80, 90,   "Bangweulu Wetlands",    "Black Lechwe, Bream, Catfish"),
    ("Zambia Kafue River Zone",                "Zambia",                 -15.80, 27.80, 80,   "Kafue River",           "Tigerfish, Bream, Catfish"),
    ("Zambia Luangwa River Fishery",           "Zambia",                 -14.00, 31.50, 70,   "Luangwa River",         "Tigerfish, Catfish, Bream"),

    # ── ZIMBABWE (more) ──
    ("Zimbabwe Zambezi River Zone",            "Zimbabwe",               -16.00, 28.50, 70,   "Zambezi River",         "Tigerfish, Nkupe, Bream"),
    ("Zimbabwe Lake Chivero Fishery",          "Zimbabwe",               -17.85, 30.85, 40,   "Lake Chivero",          "Bass, Tilapia, Catfish"),

    # ── MADAGASCAR (more) ──
    ("Madagascar Betsiboka River Zone",        "Madagascar",             -15.80, 46.30, 60,   "Betsiboka River",       "Tilapia, Catfish, Snakehead"),
    ("Madagascar Pangalanes Canal",            "Madagascar",             -20.00, 48.50, 70,   "Pangalanes Canal",      "Tilapia, Mullet, Crab"),
    ("Madagascar Mahajanga Coastal Zone",      "Madagascar",             -15.72, 46.32, 70,   "Mozambique Channel",    "Shrimp, Crab, Grouper"),

    # ── MALAWI (more) ──
    ("Malawi Shire River Fishery",             "Malawi",                 -15.00, 34.90, 60,   "Shire River",           "Chambo, Tilapia, Catfish"),

    # ── BOTSWANA (more) ──
    ("Botswana Chobe River Zone",              "Botswana",               -17.90, 24.90, 50,   "Chobe River",           "Tigerfish, Bream, Catfish"),
    ("Botswana Linyanti Wetlands",             "Botswana",               -17.80, 23.90, 60,   "Linyanti Swamp",        "Bream, Catfish, Pike"),

    # ── NAMIBIA (more) ──
    ("Namibia Kavango River Zone",             "Namibia",                -17.90, 18.00, 60,   "Kavango River",         "Tigerfish, Bream, Catfish"),
    ("Namibia Kunene River Fishery",           "Namibia",                -17.20, 11.80, 50,   "Kunene River",          "Baardman, Tilapia"),

    # ── SOUTH AFRICA (more) ──
    ("South Africa Vaal River Fishery",        "South Africa",           -26.70, 27.00, 80,   "Vaal River",            "Yellowfish, Carp, Catfish"),
    ("South Africa Orange River Zone",         "South Africa",           -28.50, 20.00, 100,  "Orange River",          "Yellowfish, Catfish"),
    ("South Africa St. Lucia Estuary",         "South Africa",           -28.00, 32.40, 40,   "St. Lucia Estuary",     "Mullet, Shrimp, Crab"),

    # ── LESOTHO ──
    ("Lesotho Caledon River Fishery",          "Lesotho",                -29.50, 27.50, 40,   "Caledon River",         "Yellowfish, Trout, Catfish"),
    ("Lesotho Senqu River Zone",               "Lesotho",                -29.80, 28.50, 50,   "Senqu/Orange River",    "Yellowfish, Trout"),

    # ── BURUNDI (more) ──
    ("Burundi Ruvubu River Fishery",           "Burundi",                -3.30, 30.50, 50,    "Ruvubu River",          "Tilapia, Catfish"),
    ("Burundi Rusizi Delta Zone",              "Burundi",                -3.40, 29.28, 40,    "Rusizi River Delta",    "Tilapia, Catfish, Kapenta"),

    # ── LIBERIA (more) ──
    ("Liberia St. Paul River Zone",            "Liberia",                 6.50, -10.50, 60,   "St. Paul River",        "Tilapia, Catfish, Bonga"),
    ("Liberia St. John River Fishery",         "Liberia",                 5.50,  -9.80, 50,   "St. John River",        "Tilapia, Catfish"),

    # ── GUINEA (more) ──
    ("Guinea Niger River Headwaters",          "Guinea",                 11.00, -10.50, 70,   "Upper Niger River",     "Tilapia, Catfish, Nile Perch"),

    # ── MALI (more) ──
    ("Mali Niger Inner Delta",                 "Mali",                   15.50,  -4.00, 200,  "Niger Inner Delta",     "Mono, Capitaine, Tilapia"),
    ("Mali Lake Debo Zone",                    "Mali",                   14.70,  -4.20, 80,   "Lake Debo",             "Capitaine, Catfish, Tilapia"),

    # ── BURKINA FASO ──
    ("Burkina Faso Kompienga Reservoir",       "Burkina Faso",           11.10,   0.70, 50,   "Kompienga Dam",         "Tilapia, Catfish, Capitaine"),
    ("Burkina Faso Bagre Reservoir",           "Burkina Faso",           11.50,   0.50, 60,   "Bagre Dam",             "Tilapia, Catfish"),
]


# ─────────────────────────────────────────────────────────────────────────────
# MINING ZONES EXTRA
# fmt: (name, country, lat, lon, radius_km, mineral_type, status)
# ─────────────────────────────────────────────────────────────────────────────
MINING_ZONES_EXTRA = [
    # ── SUDAN GOLD (top 3 African producer) ──
    ("Sudan Jebel Amer Gold Mine",             "Sudan",                  13.50, 22.00, 40, "Gold",          "active"),
    ("Sudan Hassai Gold Mine",                 "Sudan",                  20.00, 36.00, 35, "Gold",          "active"),
    ("Sudan Um Nabardi Artisanal Gold Zone",   "Sudan",                  11.00, 27.00, 60, "Gold/Artisanal","active"),
    ("Sudan Gebeit Gold Mine",                 "Sudan",                  21.50, 36.50, 25, "Gold",          "active"),

    # ── ERITREA ──
    ("Eritrea Bisha Mine",                     "Eritrea",                16.00, 37.50, 30, "Gold/Copper/Zinc","active"),
    ("Eritrea Colluli Potash Zone",            "Eritrea",                14.80, 40.50, 40, "Potash",        "development"),

    # ── ETHIOPIA (more) ──
    ("Ethiopia Kenticha Tantalum Mine",        "Ethiopia",                5.60, 38.80, 25, "Tantalum",      "active"),
    ("Ethiopia Danakil Potash Basin",          "Ethiopia",               13.00, 40.70, 80, "Potash",        "development"),
    ("Ethiopia Tigray Gold Zone",              "Ethiopia",               13.50, 38.80, 60, "Gold/Artisanal","active"),
    ("Ethiopia Shakiso Gold Mine",             "Ethiopia",                5.70, 38.90, 30, "Gold",          "active"),

    # ── SOMALIA ──
    ("Somalia Bari Region Minerals",           "Somalia",                11.00, 49.50, 80, "Iron/Titanium", "exploration"),
    ("Somalia Nugal Coal Zone",                "Somalia",                 8.50, 48.00, 60, "Coal",          "exploration"),

    # ── BURUNDI ──
    ("Burundi Musongati Nickel",               "Burundi",                -3.80, 30.10, 40, "Nickel/Cobalt", "development"),
    ("Burundi Cibitoke Tantalum",              "Burundi",                -2.90, 29.10, 25, "Tantalite",     "active"),
    ("Burundi Mabayi Gold Zone",               "Burundi",                -2.70, 29.00, 20, "Gold/Artisanal","active"),

    # ── CENTRAL AFRICAN REPUBLIC ──
    ("CAR Bangassou Diamond Zone",             "Central African Republic", 4.73, 22.82, 60, "Diamonds",     "active"),
    ("CAR Berberati Diamond/Gold Zone",        "Central African Republic", 4.26, 15.79, 70, "Diamonds/Gold","active"),
    ("CAR Ndassima Gold Mine",                 "Central African Republic", 5.80, 21.20, 35, "Gold",        "active"),
    ("CAR Bambari Diamond Zone",               "Central African Republic", 5.76, 20.64, 50, "Diamonds",    "active"),

    # ── CAMEROON (more) ──
    ("Cameroon Nkamouna Cobalt/Nickel",        "Cameroon",                3.50, 13.80, 35, "Cobalt/Nickel", "development"),
    ("Cameroon Mobilong Diamond Zone",         "Cameroon",                4.30, 15.40, 30, "Diamonds",      "exploration"),
    ("Cameroon Lom Pangar Gold Zone",          "Cameroon",                5.70, 13.60, 40, "Gold",          "active"),
    ("Cameroon Bauxite Fongo-Tongo",           "Cameroon",                5.40, 10.00, 35, "Bauxite",       "development"),

    # ── BURKINA FASO (more) ──
    ("Burkina Faso Mana-Siguiri Gold Belt",    "Burkina Faso",           11.50,  -5.00, 80,  "Gold",         "active"),
    ("Burkina Faso Wahgnion Gold Mine",        "Burkina Faso",           10.50,  -4.20, 25,  "Gold",         "active"),
    ("Burkina Faso Karma Gold Mine",           "Burkina Faso",           13.30,  -1.60, 20,  "Gold",         "active"),
    ("Burkina Faso Bissa Gold",                "Burkina Faso",           12.90,  -1.20, 25,  "Gold",         "active"),

    # ── MALI (more) ──
    ("Mali Fekola Gold Mine",                  "Mali",                   12.50, -11.50, 30, "Gold",          "active"),
    ("Mali Sadiola Gold Mine",                 "Mali",                   14.00, -11.70, 25, "Gold",          "active"),
    ("Mali Tabakoto Gold Zone",                "Mali",                   12.50, -11.10, 20, "Gold",          "active"),

    # ── GUINEA (more) ──
    ("Guinea Nimba Iron Ore Circuit",          "Guinea",                  7.60, -8.40,  60, "Iron Ore",      "development"),
    ("Guinea Gbenko Gold Zone",                "Guinea",                 10.00, -10.50, 30, "Gold",          "active"),
    ("Guinea Kiniero Gold Mine",               "Guinea",                 10.00, -9.50,  25, "Gold",          "active"),

    # ── LIBERIA (more) ──
    ("Liberia Yekepa Iron Ore Zone",           "Liberia",                 7.58, -8.55,  50, "Iron Ore",      "active"),
    ("Liberia Bong Iron Ore Mine",             "Liberia",                 6.80, -9.80,  40, "Iron Ore",      "active"),
    ("Liberia Grand Cape Mount Gold",          "Liberia",                 7.10, -11.10, 30, "Gold",          "exploration"),

    # ── SIERRA LEONE (more) ──
    ("Sierra Leone Nimini Hills Gold",         "Sierra Leone",             8.80, -11.00, 30, "Gold",          "active"),
    ("Sierra Leone Sieromco Bauxite",          "Sierra Leone",             8.10, -13.10, 25, "Bauxite",       "active"),

    # ── BENIN ──
    ("Benin Perma Iron Ore Zone",              "Benin",                  10.40,  1.30,  40, "Iron Ore",      "exploration"),
    ("Benin Dafra Gold Zone",                  "Benin",                  11.00,  2.50,  30, "Gold",          "exploration"),

    # ── TOGO ──
    ("Togo Haito Phosphate Mine",              "Togo",                    6.50,  1.20,  40, "Phosphates",    "active"),
    ("Togo Nangbeto Iron Zone",                "Togo",                    7.10,  1.50,  30, "Iron Ore",      "exploration"),
    ("Togo Agou Clinker Zone",                 "Togo",                    6.90,  0.80,  20, "Limestone",     "active"),

    # ── GHANA (more) ──
    ("Ghana Upper West Gold Belt",             "Ghana",                  10.00, -2.50,  60, "Gold",          "active"),
    ("Ghana Damang Gold Mine",                 "Ghana",                   5.10, -1.80,  25, "Gold",          "active"),
    ("Ghana Birimian Gold Belt Extension",     "Ghana",                   7.00, -2.00,  80, "Gold",          "active"),

    # ── NIGERIA (more) ──
    ("Nigeria Zamfara Artisanal Gold",         "Nigeria",                12.00,  6.00,  80, "Gold/Artisanal","active"),
    ("Nigeria Osun Artisanal Gold Zone",       "Nigeria",                 7.50,  4.50,  40, "Gold/Artisanal","active"),
    ("Nigeria Calabar Bitumen Zone",           "Nigeria",                 6.30,  8.00,  60, "Bitumen",       "development"),
    ("Nigeria Kogi Iron Ore (Itakpe)",         "Nigeria",                 7.60,  6.40,  40, "Iron Ore",      "active"),
    ("Nigeria Enugu Coal Mine",                "Nigeria",                 6.30,  7.50,  30, "Coal",          "active"),
    ("Nigeria Jos Tin/Columbite Belt",         "Nigeria",                 9.90,  8.90,  80, "Tin/Columbite", "active"),
    ("Nigeria Adamawa Gemstone Zone",          "Nigeria",                 9.50, 12.50,  40, "Gemstones",     "active"),

    # ── MOROCCO (more) ──
    ("Morocco Imiter Silver Mine",             "Morocco",                31.40, -5.40,  25, "Silver",        "active"),
    ("Morocco Oued Heimer Lead-Zinc",          "Morocco",                34.30, -4.70,  25, "Lead/Zinc",     "active"),
    ("Morocco Draa Tafilalet Cobalt",          "Morocco",                30.50, -5.70,  30, "Cobalt",        "active"),

    # ── ALGERIA (more) ──
    ("Algeria Ouenza Iron Ore Mine",           "Algeria",                35.97,  8.07,  35, "Iron Ore",      "active"),
    ("Algeria Amsmessa Gold Zone",             "Algeria",                23.00,  2.50,  50, "Gold",          "exploration"),
    ("Algeria Gara Djebilet Iron Ore",         "Algeria",                27.00, -5.00,  70, "Iron Ore",      "development"),

    # ── TUNISIA ──
    ("Tunisia Metlaoui Phosphate Zone",        "Tunisia",                34.30,  8.40,  50, "Phosphates",    "active"),
    ("Tunisia Sidi Amor Lead-Zinc Mine",       "Tunisia",                36.00,  9.00,  25, "Lead/Zinc",     "active"),
    ("Tunisia Jebel Hallouf Iron",             "Tunisia",                36.20,  8.50,  20, "Iron Ore",      "active"),

    # ── CHAD ──
    ("Chad Chari Baguirmi Gold Zone",          "Chad",                   12.00, 15.50,  60, "Gold/Artisanal","active"),
    ("Chad Tibesti Natron Zone",               "Chad",                   21.00, 17.50,  80, "Natron/Soda",   "active"),

    # ── SOUTH AFRICA (more) ──
    ("South Africa Phalaborwa Copper",         "South Africa",           -23.94, 31.14, 35, "Copper/Phosphates","active"),
    ("South Africa Palabora Titanium",         "South Africa",           -23.90, 31.10, 25, "Titanite/Copper","active"),
    ("South Africa Richards Bay Minerals",     "South Africa",           -28.80, 32.10, 30, "Titanium/Zircon","active"),
    ("South Africa Limpopo Chrome Belt",       "South Africa",           -24.50, 28.00, 100,"Chrome",        "active"),

    # ── ZIMBABWE (more) ──
    ("Zimbabwe Bikita Lithium Mine",           "Zimbabwe",               -20.10, 31.60, 30, "Lithium/Tantalum","active"),
    ("Zimbabwe Arcadia Lithium Project",       "Zimbabwe",               -17.80, 31.10, 25, "Lithium",       "development"),
    ("Zimbabwe Elvington Chrome Zone",         "Zimbabwe",               -19.00, 30.50, 40, "Chrome",        "active"),

    # ── MOZAMBIQUE (more) ──
    ("Mozambique Balama Graphite",             "Mozambique",             -13.30, 38.60, 30, "Graphite",      "active"),
    ("Mozambique Montepuez Ruby Mine",         "Mozambique",             -13.12, 39.03, 25, "Rubies",        "active"),
    ("Mozambique Kenmare Mineral Sands",       "Mozambique",             -24.00, 35.30, 30, "Titanium/Zircon","active"),

    # ── TANZANIA (more) ──
    ("Tanzania Kabanga Nickel",                "Tanzania",                -2.90, 30.60, 30, "Nickel/Cobalt", "development"),
    ("Tanzania Namoya Gold Mine",              "Tanzania",                -8.00, 27.00, 25, "Gold",          "active"),
    ("Tanzania Mahiga Graphite Project",       "Tanzania",                -6.50, 38.00, 20, "Graphite",      "development"),
    ("Tanzania Ngurudoto Gemstone Zone",       "Tanzania",                -3.40, 36.90, 20, "Tanzanite/Rubies","active"),

    # ── KENYA (more) ──
    ("Kenya Kwale Mineral Sands",              "Kenya",                  -4.20, 39.50, 30, "Titanium/Zircon","active"),
    ("Kenya Mrima Hill Rare Earth",            "Kenya",                  -4.40, 39.45, 20, "Rare Earth/Niobium","active"),
    ("Kenya Kakamega Gold Zone",               "Kenya",                   0.30, 34.60, 40, "Gold/Artisanal","active"),

    # ── DRC (more) ──
    ("DRC Manono Lithium-Tin Project",         "Democratic Republic of the Congo", -7.30, 27.40, 40, "Lithium/Tin","development"),
    ("DRC Kamituga Gold Zone",                 "Democratic Republic of the Congo", -3.05, 28.18, 35, "Gold",      "active"),
    ("DRC Luhwindja Gold Mine",                "Democratic Republic of the Congo", -2.50, 28.60, 25, "Gold",      "active"),

    # ── ANGOLA (more) ──
    ("Angola Cuango Diamond Zone",             "Angola",                  -8.00, 18.50, 60, "Diamonds",      "active"),
    ("Angola Tchikatanga Iron Ore",            "Angola",                 -11.50, 15.00, 45, "Iron Ore",      "exploration"),

    # ── ESWATINI ──
    ("Eswatini Ngwenya Iron Ore Mine",         "Eswatini",               -26.20, 31.10, 20, "Iron Ore",     "historical/tourism"),
    ("Eswatini Dvokolwako Diamond",            "Eswatini",               -26.50, 31.40, 15, "Diamonds",     "active"),

    # ── LESOTHO ──
    ("Lesotho Letseng Diamond Mine",           "Lesotho",                -29.01, 28.73, 20, "Diamonds",     "active"),

    # ── MADAGASCAR ──
    ("Madagascar Toamasina Ilmenite",          "Madagascar",             -18.15, 49.40, 40, "Ilmenite/Zircon","active"),
    ("Madagascar Ankilitelo Graphite",         "Madagascar",             -24.00, 44.00, 30, "Graphite",     "active"),
    ("Madagascar Ambatovy Nickel",             "Madagascar",             -18.90, 48.40, 30, "Nickel/Cobalt","active"),
    ("Madagascar Chrome South Zone",           "Madagascar",             -19.00, 44.50, 40, "Chrome",       "active"),

    # ── MALAWI (more) ──
    ("Malawi Tundulu Rare Earth",              "Malawi",                 -10.20, 34.70, 20, "Rare Earth",   "development"),
    ("Malawi Mkango Songwe REE",               "Malawi",                 -10.10, 33.70, 25, "Rare Earth",   "development"),

    # ── ZAMBIA (more) ──
    ("Zambia Ndola Smelter Zone",              "Zambia",                 -12.97, 28.64, 30, "Copper Smelter","active"),
    ("Zambia Chambishi Copper",                "Zambia",                 -12.65, 28.06, 25, "Copper/Cobalt", "active"),

    # ── NAMIBIA (more) ──
    ("Namibia Skorpion Zinc Mine",             "Namibia",                -27.90, 16.80, 25, "Zinc",         "active"),
    ("Namibia Swakopmund Uranium",             "Namibia",                -22.70, 14.50, 40, "Uranium",      "active"),
    ("Namibia Okorusu Fluorspar",              "Namibia",                -20.70, 16.80, 20, "Fluorspar",    "active"),

    # ── BOTSWANA (more) ──
    ("Botswana Morupule Coal Mine",            "Botswana",               -22.47, 27.31, 25, "Coal",         "active"),
    ("Botswana Selebi-Phikwe Nickel",          "Botswana",               -22.00, 27.83, 25, "Nickel/Copper","care-maintenance"),

    # ── RWANDA (more) ──
    ("Rwanda Kayumba Wolfram Mine",            "Rwanda",                  -1.80, 29.40, 20, "Tungsten (Wolfram)","active"),
    ("Rwanda Gatumba Cassiterite",             "Rwanda",                  -1.90, 29.80, 15, "Cassiterite",  "active"),
]


# ─────────────────────────────────────────────────────────────────────────────
# POLLUTION ZONES EXTRA — fills gaps across missing countries
# fmt: (name, country, lat, lon, radius_km, pollution_type, severity)
# ─────────────────────────────────────────────────────────────────────────────
POLLUTION_ZONES_EXTRA = [
    # ── CAMEROON ──
    ("Cameroon Douala Port Industrial Zone",  "Cameroon",                 4.04,  9.72, 40, "Industrial / Air & Water",   "High"),
    ("Cameroon Limbe Refinery Pollution",      "Cameroon",                 4.03,  9.20, 30, "Oil Refinery / Water",       "High"),
    ("Cameroon Yaoundé Urban Waste Zone",      "Cameroon",                 3.85, 11.52, 30, "Urban Waste / Soil",         "Medium"),

    # ── CENTRAL AFRICAN REPUBLIC ──
    ("CAR Bangui Industrial Zone",             "Central African Republic", 4.36, 18.55, 25, "Urban Waste / Air",          "Medium"),
    ("CAR Artisanal Mining Pollution",         "Central African Republic", 4.73, 22.82, 60, "Heavy Metal / Water",        "High"),

    # ── ERITREA ──
    ("Eritrea Bisha Mine Tailings",            "Eritrea",                 16.00, 37.50, 30, "Mining Tailings / Water",    "High"),
    ("Eritrea Massawa Port Pollution",         "Eritrea",                 15.61, 39.47, 25, "Marine / Port Emissions",    "Medium"),

    # ── SOMALIA ──
    ("Somalia Mogadishu Coastal Waste",        "Somalia",                  2.05, 45.34, 40, "Marine Plastic / Coastal",   "High"),
    ("Somalia Illegal Dumping Coast",          "Somalia",                 10.00, 49.00, 100,"Illegal Waste / Marine",     "Critical"),
    ("Somalia Berbera Port Industrial",        "Somalia",                 10.44, 45.02, 30, "Industrial / Air",           "Medium"),

    # ── DJIBOUTI ──
    ("Djibouti Port Industrial Zone",          "Djibouti",                11.59, 43.15, 30, "Port Emissions / Marine",    "Medium"),
    ("Djibouti Urban Waste Zone",              "Djibouti",                11.58, 43.14, 20, "Urban Waste / Soil",         "Medium"),

    # ── BURUNDI ──
    ("Burundi Bujumbura Industrial Zone",      "Burundi",                 -3.38, 29.36, 25, "Industrial / Air & Water",   "Medium"),
    ("Burundi Lake Tanganyika Pollution",      "Burundi",                 -3.40, 29.30, 50, "Water Pollution / Urban",    "Medium"),
    ("Burundi Artisanal Mine Runoff",          "Burundi",                 -3.80, 30.10, 35, "Heavy Metal / Water",        "High"),

    # ── RWANDA ──
    ("Rwanda Kigali Industrial Zone",          "Rwanda",                  -1.94, 30.06, 25, "Urban Industrial / Air",     "Medium"),
    ("Rwanda Nyabarongo River Pollution",      "Rwanda",                  -2.00, 29.80, 40, "Agricultural Runoff / Water","Medium"),
    ("Rwanda Mining Dust Zones",               "Rwanda",                  -1.80, 29.40, 30, "Mining Dust / Air",          "Medium"),

    # ── ESWATINI ──
    ("Eswatini Manzini Industrial Pollution",  "Eswatini",               -26.50, 31.40, 25, "Industrial / Air",           "Medium"),
    ("Eswatini Usuthu River Pollution",        "Eswatini",               -26.50, 31.50, 30, "Agricultural Runoff / Water","Medium"),

    # ── LESOTHO ──
    ("Lesotho Maseru Urban Waste",             "Lesotho",                -29.30, 27.48, 25, "Urban Waste / Soil",         "Medium"),
    ("Lesotho Caledon River Pollution",        "Lesotho",                -29.50, 27.50, 30, "Agricultural Chemical / Water","Low"),

    # ── ETHIOPIA (more pollution) ──
    ("Ethiopia Dire Dawa Industrial Zone",     "Ethiopia",                 9.59, 41.86, 30, "Industrial / Air & Soil",    "Medium"),
    ("Ethiopia Akaki Industrial Waste",        "Ethiopia",                 8.88, 38.80, 25, "Industrial Effluent / Water","High"),
    ("Ethiopia Hawassa Textile Effluent",      "Ethiopia",                 7.05, 38.48, 20, "Industrial Effluent / Water","High"),
    ("Ethiopia Jimma Pesticide Zone",          "Ethiopia",                 7.67, 36.83, 40, "Agricultural Chemical",      "Medium"),

    # ── SUDAN (more) ──
    ("Sudan Khartoum North Industrial",        "Sudan",                   15.60, 32.55, 35, "Industrial / Air",           "High"),
    ("Sudan Artisanal Gold Mercury Zone",      "Sudan",                   13.50, 22.00, 80, "Mercury / Soil & Water",     "Critical"),
    ("Sudan Omdurman Waste Zone",              "Sudan",                   15.64, 32.48, 30, "Urban Waste / Soil",         "Medium"),

    # ── SOUTH SUDAN ──
    ("South Sudan Oil Pollution Zone",         "South Sudan",             11.00, 32.80, 80, "Oil / Soil & Water",         "High"),
    ("South Sudan Juba Urban Waste",           "South Sudan",              4.85, 31.58, 25, "Urban Waste / Soil",         "Medium"),

    # ── CHAD (more) ──
    ("Chad N'Djamena Urban Waste",             "Chad",                   12.10, 15.04, 30, "Urban Waste / Soil",         "Medium"),
    ("Chad Oil Pipeline Leak Zone",            "Chad",                    8.70, 15.80, 60, "Oil / Soil Contamination",   "High"),

    # ── NIGER ──
    ("Niger Niamey Urban Waste Zone",          "Niger",                  13.51,  2.12, 25, "Urban Waste / Soil",         "Medium"),
    ("Niger Agadez Mining Dust",               "Niger",                  16.97,  7.99, 40, "Mining Dust / Air",          "Medium"),

    # ── MALI (more) ──
    ("Mali Bamako Urban Pollution",            "Mali",                   12.65, -8.00, 30, "Urban Industrial / Air",     "Medium"),
    ("Mali Artisanal Gold Mercury",            "Mali",                   13.20, -9.90, 60, "Mercury / Water & Soil",     "Critical"),
    ("Mali Niger River Pollution",             "Mali",                   15.50, -4.00, 80, "Agricultural / Water",       "Medium"),

    # ── BURKINA FASO ──
    ("Burkina Ouagadougou Waste Zone",         "Burkina Faso",           12.37, -1.52, 30, "Urban Waste / Soil",         "Medium"),
    ("Burkina Artisanal Mining Pollution",     "Burkina Faso",           13.00, -2.00, 70, "Mercury / Water & Soil",     "Critical"),
    ("Burkina Faso Mouhoun River Runoff",      "Burkina Faso",           11.20, -3.50, 50, "Agricultural Chemical",      "Medium"),

    # ── TOGO ──
    ("Togo Lomé Industrial Zone",              "Togo",                    6.14,  1.22, 25, "Industrial / Air & Port",    "Medium"),
    ("Togo Kpeme Phosphate Waste",             "Togo",                    6.20,  1.50, 30, "Phosphate Dust / Soil",      "High"),
    ("Togo Mono River Chemical Zone",          "Togo",                    7.00,  1.50, 40, "Agricultural Chemical / Water","Medium"),

    # ── BENIN ──
    ("Benin Cotonou Port Emissions",           "Benin",                   6.37,  2.42, 30, "Port Emissions / Marine",    "Medium"),
    ("Benin Lake Nokoue Pollution",            "Benin",                   6.38,  2.47, 40, "Water Pollution / Urban",    "High"),
    ("Benin Seme Oil Spill Zone",              "Benin",                   6.35,  2.60, 35, "Oil / Coastal",              "High"),

    # ── LIBERIA ──
    ("Liberia Monrovia Industrial Waste",      "Liberia",                  6.30, -10.80, 25, "Urban Waste / Soil",       "Medium"),
    ("Liberia Harbel Rubber Effluent",         "Liberia",                  6.30, -10.40, 30, "Industrial Rubber / Water","Medium"),
    ("Liberia Mining Sediment Zone",           "Liberia",                  7.58,  -8.55, 40, "Sediment / Water",         "Medium"),

    # ── SIERRA LEONE ──
    ("Sierra Leone Freetown Urban Waste",      "Sierra Leone",             8.49, -13.23, 25, "Urban Waste / Soil",       "Medium"),
    ("Sierra Leone Koidu Mine Waste",          "Sierra Leone",             8.65, -10.97, 35, "Mining Waste / Water",     "High"),

    # ── GUINEA ──
    ("Guinea Conakry Industrial Waste",        "Guinea",                   9.53, -13.70, 30, "Urban Industrial / Sea",   "Medium"),
    ("Guinea Bauxite Mine Runoff",             "Guinea",                  11.10, -13.90, 50, "Bauxite Dust / Water",     "High"),

    # ── GUINEA-BISSAU ──
    ("Guinea-Bissau Bissau Urban Waste",       "Guinea-Bissau",           11.86, -15.60, 25, "Urban Waste / Coastal",    "Medium"),
    ("Guinea-Bissau Cashew Pesticide Zone",    "Guinea-Bissau",           11.50, -15.00, 60, "Agricultural Chemical",    "Medium"),

    # ── THE GAMBIA ──
    ("Gambia Banjul Industrial Waste",         "The Gambia",              13.45, -16.57, 20, "Urban Waste / Coastal",    "Medium"),
    ("Gambia River Plastic Pollution",         "The Gambia",              13.40, -15.30, 50, "Marine Plastic / Water",   "Medium"),

    # ── ANGOLA (more) ──
    ("Angola Lobito Industrial Zone",          "Angola",                 -12.36,  13.55, 30, "Industrial / Air & Sea",   "Medium"),
    ("Angola Malanje Agricultural Runoff",     "Angola",                  -9.54,  16.34, 40, "Agricultural / Water",     "Low"),

    # ── NAMIBIA (more) ──
    ("Namibia Oranjemund Tailings",            "Namibia",                -28.55,  16.43, 30, "Diamond Tailings / Coastal","Medium"),
    ("Namibia Uis Mine Dust Zone",             "Namibia",                -21.25,  14.85, 25, "Mining Dust / Soil",       "Medium"),

    # ── CAR ──
    ("CAR Bambari Mining Runoff",              "Central African Republic", 5.76, 20.64, 40, "Heavy Metal / Water",        "High"),

    # ── MAURITANIA ──
    ("Mauritania Nouakchott Industrial",       "Mauritania",              18.08, -15.97, 30, "Industrial / Coastal",      "Medium"),
    ("Mauritania Zouerate Mining Dust",        "Mauritania",              22.74, -12.47, 50, "Iron Ore Dust / Air",       "High"),

    # ── CAPE VERDE ──
    ("Cape Verde Praia Coastal Waste",         "Cape Verde",              14.93, -23.51, 30, "Marine Plastic / Coastal",  "Medium"),

    # ── SAO TOME ──
    ("Sao Tome Urban Waste Zone",              "Sao Tome and Principe",    0.33,  6.73, 15, "Urban Waste / Coastal",     "Low"),

    # ── COMOROS ──
    ("Comoros Moroni Coastal Waste",           "Comoros",                -11.70, 43.24, 20, "Marine Plastic / Coastal",  "Medium"),

    # ── REUNION / MAURITIUS ──
    ("Mauritius Coastal Plastic Belt",         "Mauritius",              -20.20, 57.50, 40, "Marine Plastic / Coastal",  "Low"),

    # ── SEYCHELLES ──
    ("Seychelles Mahe Coastal Waste",          "Seychelles",              -4.62, 55.45, 30, "Marine Plastic / Coastal",  "Low"),
]
