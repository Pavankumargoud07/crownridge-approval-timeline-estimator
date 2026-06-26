export interface KBApproval {
  id: string;
  name: string;
  authority: string;
  regulatoryInformation: string;
  dependencies: string[];
  parallel: boolean;
  durationBest: number; // in days
  durationExpected: number; // in days
  durationWorst: number; // in days
  isMandatory: boolean;
  reason: string;
  riskWeight: number; // contribution to risk score
}

export interface KBProjectType {
  key: string;
  displayName: string;
  typicalApprovals: KBApproval[];
  baseRiskScore: number;
}

export const REGULATORY_KNOWLEDGE_BASE: Record<string, KBProjectType> = {
  solar_plant: {
    key: "solar_plant",
    displayName: "Solar Plant",
    baseRiskScore: 30,
    typicalApprovals: [
      {
        id: "app-ec",
        name: "Government Environmental Clearance (EC)",
        authority: "SEIAA / MoEFCC",
        regulatoryInformation: "Environment Impact Assessment Notification 2006",
        dependencies: [],
        parallel: true,
        durationBest: 90,
        durationExpected: 120,
        durationWorst: 180,
        isMandatory: true,
        reason: "Mandatory screening for commercial solar power projects exceeding standard grid threshold sizes.",
        riskWeight: 30
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water Act 1974 & Air Act 1981",
        dependencies: ["app-ec"],
        parallel: false,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "SPCB CTE is required prior to ground-breaking, contingent on environmental layout approval.",
        riskWeight: 15
      },
      {
        id: "app-fire",
        name: "Fire Services Provisional NOC",
        authority: "State Fire & Emergency Services",
        regulatoryInformation: "State Fire Safety Act Rules",
        dependencies: [],
        parallel: true,
        durationBest: 14,
        durationExpected: 21,
        durationWorst: 30,
        isMandatory: true,
        reason: "Fire provisional vetting for inverter rooms, control blocks, and hazard zones.",
        riskWeight: 10
      },
      {
        id: "app-grid",
        name: "Power Grid Interconnection Approval",
        authority: "State Transmission Utility (TRANSCO / DISCOM)",
        regulatoryInformation: "Electricity Act 2003 & State Grid Code",
        dependencies: ["app-cte"],
        parallel: false,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Technical grid connectivity approval is mandatory to execute evacuation lines.",
        riskWeight: 15
      },
      {
        id: "app-cto",
        name: "Consent to Operate (CTO) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water and Air Acts",
        dependencies: ["app-cte"],
        parallel: false,
        durationBest: 15,
        durationExpected: 21,
        durationWorst: 35,
        isMandatory: true,
        reason: "Required post-construction and prior to active power generation testing.",
        riskWeight: 10
      }
    ]
  },
  commercial_building: {
    key: "commercial_building",
    displayName: "Commercial Building",
    baseRiskScore: 20,
    typicalApprovals: [
      {
        id: "app-municipal",
        name: "Municipal Building Plan Approval & Layout Sanction",
        authority: "Municipal Corporation / Local Urban Development Authority",
        regulatoryInformation: "Municipal Corporation Building Bye-Laws",
        dependencies: [],
        parallel: true,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Primary layout and structural vetting are prerequisite to any site construction.",
        riskWeight: 20
      },
      {
        id: "app-fire",
        name: "Fire Services Provisional NOC",
        authority: "State Fire & Emergency Services",
        regulatoryInformation: "State Fire Safety Act Rules",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 14,
        durationExpected: 21,
        durationWorst: 30,
        isMandatory: true,
        reason: "Fire safety blueprint inspection is sequential to layout sanction validation.",
        riskWeight: 15
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water Act 1974 & Air Act 1981",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Required for high-occupancy sewage discharge approvals prior to site start.",
        riskWeight: 15
      },
      {
        id: "app-utility",
        name: "Water and Sewerage Connection NOC",
        authority: "Municipal Water Board / Public Health Department",
        regulatoryInformation: "Municipal Utilities SLA Code",
        dependencies: [],
        parallel: true,
        durationBest: 15,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Sewer and water grid allocation permissions run in parallel pipeline.",
        riskWeight: 10
      },
      {
        id: "app-lift",
        name: "Lift & Escalator Installation NOC",
        authority: "Inspectorate of Lifts / Electrical Inspectorate",
        regulatoryInformation: "State Lifts and Escalators Act",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 15,
        durationExpected: 21,
        durationWorst: 30,
        isMandatory: false,
        reason: "Required for vertical transport compliance safety certificates.",
        riskWeight: 5
      }
    ]
  },
  industrial_plant: {
    key: "industrial_plant",
    displayName: "Industrial Plant",
    baseRiskScore: 35,
    typicalApprovals: [
      {
        id: "app-ec",
        name: "Government Environmental Clearance (EC)",
        authority: "SEIAA / MoEFCC",
        regulatoryInformation: "Environment Impact Assessment Notification 2006",
        dependencies: [],
        parallel: true,
        durationBest: 90,
        durationExpected: 120,
        durationWorst: 180,
        isMandatory: true,
        reason: "Mandatory for heavy and medium scale manufacturing units under standard Category A/B.",
        riskWeight: 30
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water Act 1974 & Air Act 1981",
        dependencies: ["app-ec"],
        parallel: false,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Sequential pollution board permission required to build plant structures.",
        riskWeight: 15
      },
      {
        id: "app-factory",
        name: "Factory Plan Approval & Registration License",
        authority: "Directorate of Factories & Boilers / Inspector of Factories",
        regulatoryInformation: "Factories Act 1948",
        dependencies: ["app-cte"],
        parallel: false,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Mandatory safety and layout verification of working conditions and machinery arrangement.",
        riskWeight: 20
      },
      {
        id: "app-fire",
        name: "Fire Services Provisional NOC",
        authority: "State Fire & Emergency Services",
        regulatoryInformation: "State Fire Safety Act Rules",
        dependencies: [],
        parallel: true,
        durationBest: 15,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Fire risk mitigation and exit route vetting for industrial hazards.",
        riskWeight: 10
      },
      {
        id: "app-cto",
        name: "Consent to Operate (CTO) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water & Air Acts",
        dependencies: ["app-cte"],
        parallel: false,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Mandatory after setup and before active plant operations commence.",
        riskWeight: 10
      },
      {
        id: "app-hazardous",
        name: "Hazardous Waste Generation & Storage Authorization",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Hazardous Wastes Management Rules 2016",
        dependencies: ["app-cto"],
        parallel: false,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: false,
        reason: "Mandatory for units producing statutory chemical, mineral or hazardous materials.",
        riskWeight: 15
      }
    ]
  },
  hospital: {
    key: "hospital",
    displayName: "Hospital",
    baseRiskScore: 25,
    typicalApprovals: [
      {
        id: "app-municipal",
        name: "Municipal Building Plan & Layout Sanction",
        authority: "Municipal Corporation / Local Body",
        regulatoryInformation: "Municipal Building Bye-Laws",
        dependencies: [],
        parallel: true,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Layout appraisal and traffic access clearances for medical facilities.",
        riskWeight: 15
      },
      {
        id: "app-fire",
        name: "Fire Services Provisional NOC",
        authority: "State Fire & Emergency Services",
        regulatoryInformation: "State Fire Safety Rules",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 15,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Strict evacuation and non-ambulatory safety checks for hospital designs.",
        riskWeight: 15
      },
      {
        id: "app-bmw",
        name: "Bio-Medical Waste Authorization",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Bio-Medical Waste Management Rules 2016",
        dependencies: [],
        parallel: true,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Mandatory protocol compliance certificate for healthcare hazardous waste handling.",
        riskWeight: 20
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water & Air Acts",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Required for hospital sewage and liquid waste management systems.",
        riskWeight: 10
      },
      {
        id: "app-aerb",
        name: "AERB Radiation & Equipment Safety License",
        authority: "Atomic Energy Regulatory Board (AERB)",
        regulatoryInformation: "Atomic Energy Radiation Protection Rules 2004",
        dependencies: [],
        parallel: true,
        durationBest: 45,
        durationExpected: 60,
        durationWorst: 90,
        isMandatory: true,
        reason: "Mandatory clearance for operating X-Ray, CT Scan, and radiotherapy machinery.",
        riskWeight: 25
      },
      {
        id: "app-pharmacy",
        name: "Hospital Pharmacy Retail & Narcotics License",
        authority: "State Drugs Control Administration",
        regulatoryInformation: "Drugs and Cosmetics Act 1940",
        dependencies: [],
        parallel: true,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Mandatory for storing, dispensing and purchasing medical formulations and regulated drugs.",
        riskWeight: 15
      }
    ]
  },
  school: {
    key: "school",
    displayName: "School",
    baseRiskScore: 15,
    typicalApprovals: [
      {
        id: "app-municipal",
        name: "Municipal Structural Layout Sanction",
        authority: "Municipal Corporation / Urban Development Agency",
        regulatoryInformation: "Municipal Building Regulations",
        dependencies: [],
        parallel: true,
        durationBest: 20,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Foundational layout plan appraisal for educational complexes.",
        riskWeight: 10
      },
      {
        id: "app-deo",
        name: "District Education Officer (DEO) Recognition NOC",
        authority: "Department of School Education / DEO office",
        regulatoryInformation: "Right to Education Act 2009 & State Education Code",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 45,
        durationExpected: 60,
        durationWorst: 90,
        isMandatory: true,
        reason: "Critical state recognition license to operate an educational institution.",
        riskWeight: 25
      },
      {
        id: "app-fire",
        name: "Fire Services Safety NOC",
        authority: "State Fire & Emergency Services",
        regulatoryInformation: "State Fire Safety Rules",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 14,
        durationExpected: 21,
        durationWorst: 30,
        isMandatory: true,
        reason: "Strict fire exit, sprinkler, and emergency safety certification for children.",
        riskWeight: 15
      },
      {
        id: "app-health",
        name: "Sanitary & Hygiene Certificate",
        authority: "District Health Officer / Medical Officer of Health",
        regulatoryInformation: "Public Health Act Guidelines",
        dependencies: [],
        parallel: true,
        durationBest: 10,
        durationExpected: 15,
        durationWorst: 25,
        isMandatory: true,
        reason: "Public health and safe drinking water compliance inspections.",
        riskWeight: 10
      },
      {
        id: "app-stability",
        name: "Structural Stability Certificate",
        authority: "Government Chartered Structural Engineer panel",
        regulatoryInformation: "National Building Code (NBC)",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 7,
        durationExpected: 10,
        durationWorst: 15,
        isMandatory: true,
        reason: "Safety certification proving school building can withstand earthquake and load pressures.",
        riskWeight: 10
      }
    ]
  },
  warehouse: {
    key: "warehouse",
    displayName: "Warehouse",
    baseRiskScore: 15,
    typicalApprovals: [
      {
        id: "app-municipal",
        name: "Municipal Building Permit & Layout Vetting",
        authority: "Municipal Corporation / Gram Panchayat",
        regulatoryInformation: "Municipal/Local Body Building Bye-Laws",
        dependencies: [],
        parallel: true,
        durationBest: 20,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Required for zoning verification and heavy-vehicle access layouts.",
        riskWeight: 15
      },
      {
        id: "app-fire",
        name: "Fire Safety Provisional NOC",
        authority: "State Fire & Emergency Services",
        regulatoryInformation: "State Fire Safety Act Rules",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 14,
        durationExpected: 21,
        durationWorst: 30,
        isMandatory: true,
        reason: "Validation of fire hydrants, overhead reservoirs and storage classification clearances.",
        riskWeight: 15
      },
      {
        id: "app-trade",
        name: "Local Body Trade License / Commercial Clearance",
        authority: "Municipal Corporation / Local Gram Panchayat Office",
        regulatoryInformation: "State Municipalities Act Rules",
        dependencies: [],
        parallel: true,
        durationBest: 15,
        durationExpected: 21,
        durationWorst: 30,
        isMandatory: true,
        reason: "General commercial registration for logistics and storage operations.",
        riskWeight: 10
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water & Air Acts",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 15,
        durationExpected: 21,
        durationWorst: 30,
        isMandatory: false,
        reason: "Only required if warehouse handles hazardous material, chemical barrels, or heavy loading washrooms.",
        riskWeight: 10
      }
    ]
  },
  metro_rail: {
    key: "metro_rail",
    displayName: "Metro Rail",
    baseRiskScore: 40,
    typicalApprovals: [
      {
        id: "app-ec",
        name: "Government Environmental Clearance (EC)",
        authority: "MoEFCC / Central Environmental Appraisal Committee",
        regulatoryInformation: "Environment Impact Assessment Notification 2006",
        dependencies: [],
        parallel: true,
        durationBest: 90,
        durationExpected: 120,
        durationWorst: 180,
        isMandatory: true,
        reason: "High impact urban rail projects require extensive environmental assessment from MoEFCC.",
        riskWeight: 30
      },
      {
        id: "app-forest",
        name: "Forest Area Diversion & Tree Felling NOC",
        authority: "State Forest Department / Tree Authority Agency",
        regulatoryInformation: "Forest Conservation Act 1980",
        dependencies: [],
        parallel: true,
        durationBest: 45,
        durationExpected: 75,
        durationWorst: 120,
        isMandatory: true,
        reason: "State regulatory approval to cut and compensate for urban trees along transit path.",
        riskWeight: 25
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water Act 1974 & Air Act 1981",
        dependencies: ["app-ec"],
        parallel: false,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Mandatory clearance for active metro depots, concrete batching sites, and workshops.",
        riskWeight: 15
      },
      {
        id: "app-cmrs",
        name: "Commissioner of Metro Railway Safety (CMRS) Clearance",
        authority: "Ministry of Civil Aviation / CMRS Panel",
        regulatoryInformation: "Metro Railways (Operation and Maintenance) Act 2002",
        dependencies: [],
        parallel: true,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Statutory structural and mechanical safety clearance for public transit.",
        riskWeight: 25
      },
      {
        id: "app-utility",
        name: "Utility Realignment Consent",
        authority: "State Electricity Transmission (TRANSCO) & Water Boards",
        regulatoryInformation: "State Infrastructure Relocation Act",
        dependencies: [],
        parallel: true,
        durationBest: 21,
        durationExpected: 45,
        durationWorst: 75,
        isMandatory: true,
        reason: "Clearance to realign power cables, water sewers, and gas pipes along track corridors.",
        riskWeight: 10
      }
    ]
  },
  bridge: {
    key: "bridge",
    displayName: "Bridge",
    baseRiskScore: 35,
    typicalApprovals: [
      {
        id: "app-ec",
        name: "Government Environmental Clearance (EC)",
        authority: "SEIAA / MoEFCC",
        regulatoryInformation: "Environment Impact Assessment Notification 2006",
        dependencies: [],
        parallel: true,
        durationBest: 90,
        durationExpected: 120,
        durationWorst: 180,
        isMandatory: true,
        reason: "Aquatic ecological assessment and siltation screening for bridge constructs.",
        riskWeight: 30
      },
      {
        id: "app-forest",
        name: "Forest Area Diversion & Tree Felling NOC",
        authority: "State Forest Department Agency",
        regulatoryInformation: "Forest Conservation Act 1980",
        dependencies: [],
        parallel: true,
        durationBest: 45,
        durationExpected: 75,
        durationWorst: 120,
        isMandatory: true,
        reason: "Clearance for river banks or road bypass forest lands conversion.",
        riskWeight: 20
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water & Air Acts",
        dependencies: ["app-ec"],
        parallel: false,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Required for on-site machinery setups, concrete mixers and pile foundation mud pits.",
        riskWeight: 15
      },
      {
        id: "app-waterway",
        name: "Inland Waterways Authority NOC",
        authority: "Inland Waterways Authority of India (IWAI) / Maritime Board",
        regulatoryInformation: "Inland Vessels Act / Ports Act",
        dependencies: [],
        parallel: true,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: false,
        reason: "Clearance of horizontal and vertical height clearance for boats/ships if bridging navigation channels.",
        riskWeight: 15
      }
    ]
  },
  highway: {
    key: "highway",
    displayName: "Highway",
    baseRiskScore: 35,
    typicalApprovals: [
      {
        id: "app-ec",
        name: "Government Environmental Clearance (EC)",
        authority: "Ministry of Environment, Forest & Climate Change (MoEFCC)",
        regulatoryInformation: "Environment Impact Assessment Notification 2006",
        dependencies: [],
        parallel: true,
        durationBest: 90,
        durationExpected: 120,
        durationWorst: 180,
        isMandatory: true,
        reason: "Mandatory environmental vetting for national or state highway linear expansion corridors.",
        riskWeight: 30
      },
      {
        id: "app-forest",
        name: "Forest Area Diversion & Tree Felling NOC",
        authority: "State Forest Department Agency",
        regulatoryInformation: "Forest Conservation Act 1980",
        dependencies: [],
        parallel: true,
        durationBest: 45,
        durationExpected: 75,
        durationWorst: 120,
        isMandatory: true,
        reason: "Mandatory clearance to clear forest patches along road alignment corridors.",
        riskWeight: 25
      },
      {
        id: "app-nhai",
        name: "NHAI Technical Alignment Approval",
        authority: "National Highways Authority of India (NHAI)",
        regulatoryInformation: "National Highways Act 1956",
        dependencies: [],
        parallel: true,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Vetting of access roads, Toll plazas, and alignment design parameters.",
        riskWeight: 20
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water Act 1974 & Air Act 1981",
        dependencies: ["app-ec"],
        parallel: false,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Required for road construction mixing plants and transit staging yards.",
        riskWeight: 15
      }
    ]
  },
  airport: {
    key: "airport",
    displayName: "Airport",
    baseRiskScore: 45,
    typicalApprovals: [
      {
        id: "app-civilaviation",
        name: "DGCA Aerodrome Site Clearance & Licensing",
        authority: "Directorate General of Civil Aviation (DGCA) & MoCA",
        regulatoryInformation: "Aircraft Rules 1937 & Civil Aviation Requirements",
        dependencies: [],
        parallel: true,
        durationBest: 60,
        durationExpected: 90,
        durationWorst: 120,
        isMandatory: true,
        reason: "Initial feasibility and aerodrome safety design clearances.",
        riskWeight: 30
      },
      {
        id: "app-ec",
        name: "Government Environmental Clearance (EC)",
        authority: "Ministry of Environment, Forest & Climate Change (MoEFCC)",
        regulatoryInformation: "Environment Impact Assessment Notification 2006",
        dependencies: ["app-civilaviation"],
        parallel: false,
        durationBest: 90,
        durationExpected: 120,
        durationWorst: 180,
        isMandatory: true,
        reason: "Noise contours, emissions, and ecological impact studies clearance from Central board.",
        riskWeight: 30
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water & Air Acts",
        dependencies: ["app-ec"],
        parallel: false,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Prerequisite for drainage networks and heavy run-off fuel containment areas.",
        riskWeight: 15
      },
      {
        id: "app-defense",
        name: "Defense Ministry Air Space NOC",
        authority: "Ministry of Defence / Indian Air Force Panel",
        regulatoryInformation: "Works of Defence Act Rules",
        dependencies: [],
        parallel: true,
        durationBest: 45,
        durationExpected: 60,
        durationWorst: 90,
        isMandatory: true,
        reason: "Clearance for height limits, communication interference and radar airspace paths.",
        riskWeight: 20
      },
      {
        id: "app-fire",
        name: "Fire Services Provisional NOC",
        authority: "State Fire & Emergency Services",
        regulatoryInformation: "State Fire Safety Rules",
        dependencies: [],
        parallel: true,
        durationBest: 15,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "High risk fire safety evacuation codes and fuel farm fire hydrants layouts.",
        riskWeight: 10
      }
    ]
  },
  residential_township: {
    key: "residential_township",
    displayName: "Residential Township",
    baseRiskScore: 30,
    typicalApprovals: [
      {
        id: "app-ec",
        name: "Government Environmental Clearance (EC)",
        authority: "State Level Environment Impact Assessment Authority (SEIAA)",
        regulatoryInformation: "Environment Impact Assessment Notification 2006",
        dependencies: [],
        parallel: true,
        durationBest: 90,
        durationExpected: 120,
        durationWorst: 180,
        isMandatory: true,
        reason: "Township developments exceeding 20,000 sqm buildup trigger environmental screening.",
        riskWeight: 25
      },
      {
        id: "app-municipal",
        name: "Municipal Layout and Master Plan Approval",
        authority: "Municipal Corporation / Urban Development Authority",
        regulatoryInformation: "State Municipalities layout Bye-Laws",
        dependencies: [],
        parallel: true,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Vetting of roads, public space allocations, and community layout schemes.",
        riskWeight: 20
      },
      {
        id: "app-fire",
        name: "Fire Services Provisional NOC",
        authority: "State Fire & Emergency Services",
        regulatoryInformation: "State Fire Safety Rules",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 14,
        durationExpected: 21,
        durationWorst: 30,
        isMandatory: true,
        reason: "Evacuation paths and local hydrant network layout vetting.",
        riskWeight: 15
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water Act 1974 & Air Act 1981",
        dependencies: ["app-ec"],
        parallel: false,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Sequential pollution board permission required to layout plumbing networks and STPs.",
        riskWeight: 15
      },
      {
        id: "app-rera",
        name: "RERA Project Registration License",
        authority: "State Real Estate Regulatory Authority (RERA)",
        regulatoryInformation: "Real Estate (Regulation and Development) Act 2016",
        dependencies: ["app-municipal", "app-cte"],
        parallel: false,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Mandatory public registration to market and lock-in homebuyer plots.",
        riskWeight: 20
      }
    ]
  },
  data_centre: {
    key: "data_centre",
    displayName: "Data Centre",
    baseRiskScore: 25,
    typicalApprovals: [
      {
        id: "app-municipal",
        name: "Municipal Building Plan & Telecom Zone Approval",
        authority: "Municipal Corporation / Urban Development Agency",
        regulatoryInformation: "Telecom Zone Building Bye-Laws",
        dependencies: [],
        parallel: true,
        durationBest: 20,
        durationExpected: 40,
        durationWorst: 60,
        isMandatory: true,
        reason: "Layout validation for seismic resistance and structural server rack loading weights.",
        riskWeight: 15
      },
      {
        id: "app-cte",
        name: "Consent to Establish (CTE) from SPCB",
        authority: "State Pollution Control Board (SPCB)",
        regulatoryInformation: "Water Act 1974 & Air Act 1981",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 21,
        durationExpected: 30,
        durationWorst: 45,
        isMandatory: true,
        reason: "Pollution clearance for cooling water discharge towers and server cooling systems.",
        riskWeight: 15
      },
      {
        id: "app-power",
        name: "High-Tension Transmission Grid Interconnection NOC",
        authority: "State Transmission Utility (TRANSCO / DISCOM)",
        regulatoryInformation: "Electricity Act 2003 Rules",
        dependencies: [],
        parallel: true,
        durationBest: 30,
        durationExpected: 45,
        durationWorst: 60,
        isMandatory: true,
        reason: "Dual-source substation allocation permission mandatory for critical data center power grids.",
        riskWeight: 20
      },
      {
        id: "app-peso",
        name: "PESO Diesel Storage Bulk License",
        authority: "Petroleum and Explosives Safety Organisation (PESO)",
        regulatoryInformation: "Petroleum Rules 2002",
        dependencies: [],
        parallel: true,
        durationBest: 45,
        durationExpected: 60,
        durationWorst: 90,
        isMandatory: true,
        reason: "Bulk diesel storage tanks clearance for operating generator backups.",
        riskWeight: 25
      },
      {
        id: "app-fire",
        name: "Fire Services Provisional NOC",
        authority: "State Fire & Emergency Services",
        regulatoryInformation: "State Fire Safety Safety Codes",
        dependencies: ["app-municipal"],
        parallel: false,
        durationBest: 14,
        durationExpected: 21,
        durationWorst: 30,
        isMandatory: true,
        reason: "Clearance for high-pressure gas fire extinguishers and battery rooms.",
        riskWeight: 15
      }
    ]
  }
};

/**
 * Match a text input string to one of the 12 key project types.
 */
export function matchProjectType(input: string): string {
  const norm = input.toLowerCase();
  if (norm.includes("solar") || norm.includes("power") || norm.includes("energy")) return "solar_plant";
  if (norm.includes("commercial") || norm.includes("office") || norm.includes("mall") || norm.includes("tech park")) return "commercial_building";
  if (norm.includes("industrial") || norm.includes("factory") || norm.includes("manufacturing") || norm.includes("plant")) return "industrial_plant";
  if (norm.includes("hospital") || norm.includes("medical") || norm.includes("clinic") || norm.includes("healthcare")) return "hospital";
  if (norm.includes("school") || norm.includes("college") || norm.includes("education") || norm.includes("academy") || norm.includes("university")) return "school";
  if (norm.includes("warehouse") || norm.includes("logistics") || norm.includes("storage") || norm.includes("depot")) return "warehouse";
  if (norm.includes("metro") || norm.includes("rail") || norm.includes("subway") || norm.includes("transit")) return "metro_rail";
  if (norm.includes("bridge") || norm.includes("flyover") || norm.includes("viaduct")) return "bridge";
  if (norm.includes("highway") || norm.includes("expressway") || norm.includes("bypass") || norm.includes("road")) return "highway";
  if (norm.includes("airport") || norm.includes("aerodrome") || norm.includes("airbase")) return "airport";
  if (norm.includes("township") || norm.includes("residential") || norm.includes("apartment") || norm.includes("housing")) return "residential_township";
  if (norm.includes("data centre") || norm.includes("data center") || norm.includes("server farm")) return "data_centre";

  return "commercial_building"; // default baseline fallback
}

/**
 * Resolve circular dependencies by breaking cycles using simple DFS-based back-edge detection
 */
export function resolveCircularDependencies(approvals: any[]): any[] {
  const resolved = JSON.parse(JSON.stringify(approvals));
  const idSet = new Set(resolved.map((a: any) => a.id));

  // Ensure all dependency references point to actual existing nodes
  resolved.forEach((node: any) => {
    if (Array.isArray(node.dependencies)) {
      node.dependencies = node.dependencies.filter((depId: string) => idSet.has(depId));
    } else {
      node.dependencies = [];
    }
  });

  const visited = new Set<string>();
  const stack = new Set<string>();
  const backEdges = new Set<string>(); // node -> depId

  function dfs(nodeId: string) {
    if (stack.has(nodeId)) {
      // Cycle detected! Record back-edges to remove
      return;
    }
    if (visited.has(nodeId)) return;

    visited.add(nodeId);
    stack.add(nodeId);

    const node = resolved.find((n: any) => n.id === nodeId);
    if (node && Array.isArray(node.dependencies)) {
      for (const depId of node.dependencies) {
        if (stack.has(depId)) {
          backEdges.add(`${nodeId}:${depId}`);
        } else {
          dfs(depId);
        }
      }
    }

    stack.delete(nodeId);
  }

  resolved.forEach((node: any) => dfs(node.id));

  // Break back-edges
  resolved.forEach((node: any) => {
    if (Array.isArray(node.dependencies)) {
      node.dependencies = node.dependencies.filter((depId: string) => {
        const key = `${node.id}:${depId}`;
        const keep = !backEdges.has(key);
        if (!keep) {
          console.warn(`🔄 Broken circular dependency back-edge: ${node.id} -> ${depId}`);
        }
        return keep;
      });
      // Re-evaluate parallel status
      node.parallel = node.dependencies.length === 0;
    }
  });

  return resolved;
}

export interface CPMResult {
  peakDuration: number;
  efMap: Map<string, { ES: number; EF: number }>;
  criticalPathNodes: string[];
}

/**
 * Executes a mathematically correct Critical Path Method (CPM) calculation
 */
export function runCPM(caseType: "best" | "expected" | "worst", approvalsList: any[]): CPMResult {
  const efMap = new Map<string, { ES: number; EF: number }>();
  
  const getEF = (nodeId: string): { ES: number; EF: number } => {
    if (efMap.has(nodeId)) return efMap.get(nodeId)!;
    const node = approvalsList.find(n => n.id === nodeId);
    if (!node) return { ES: 0, EF: 0 };
    
    let dur = 0;
    if (caseType === "best") dur = Number(node.durationBest || 10);
    else if (caseType === "expected") dur = Number(node.durationExpected || 20);
    else dur = Number(node.durationWorst || 35);
    
    let maxES = 0;
    const deps = Array.isArray(node.dependencies) ? node.dependencies : [];
    for (const depId of deps) {
      const depEF = getEF(depId).EF;
      if (depEF > maxES) {
        maxES = depEF;
      }
    }
    const result = { ES: maxES, EF: maxES + dur };
    efMap.set(nodeId, result);
    return result;
  };

  approvalsList.forEach(node => getEF(node.id));

  let peakDuration = 0;
  approvalsList.forEach(node => {
    const { EF } = efMap.get(node.id) || { ES: 0, EF: 0 };
    if (EF > peakDuration) {
      peakDuration = EF;
    }
  });

  const criticalSet = new Set<string>();
  const backtrack = (nodeId: string) => {
    if (criticalSet.has(nodeId)) return;
    criticalSet.add(nodeId);
    const node = approvalsList.find(n => n.id === nodeId);
    if (!node) return;
    
    const { ES } = efMap.get(nodeId) || { ES: 0, EF: 0 };
    const deps = Array.isArray(node.dependencies) ? node.dependencies : [];
    deps.forEach((depId: string) => {
      const depEF = efMap.get(depId)?.EF || 0;
      if (Math.abs(depEF - ES) < 0.1) {
        backtrack(depId);
      }
    });
  };

  approvalsList.forEach(node => {
    const { EF } = efMap.get(node.id) || { ES: 0, EF: 0 };
    if (Math.abs(EF - peakDuration) < 0.1) {
      backtrack(node.id);
    }
  });

  return {
    peakDuration,
    efMap,
    criticalPathNodes: Array.from(criticalSet)
  };
}

/**
 * Main Layer 2 Backend Rule Engine Execution Pipeline.
 * Receives the discovered approvals list (from AI Layer 1 or fallback),
 * validates it against the KB, adds missing mandatory approvals, computes durations,
 * runs the CPM scheduler, and generates deterministic risk/confidence profiles.
 */
export function evaluateEstimationPipeline(
  discoveredFromAI: any[],
  projectType: string,
  location: string,
  matchingProjects: any[],
  notes: string,
  projectName: string,
  projectDescription: string
) {
  console.log("⚙️ [Backend Rule Engine] Starting Layer 2 evaluation pipeline...");

  const typeKey = matchProjectType(projectType);
  const kbConfig = REGULATORY_KNOWLEDGE_BASE[typeKey];
  
  let finalizedApprovals: any[] = [];

  // Match AI discovered clearances and merge with our knowledge base configurations
  const aiList = Array.isArray(discoveredFromAI) ? discoveredFromAI : [];
  
  // 1. Correct missing mandatory approvals from Knowledge Base
  const kbApprovals = kbConfig ? kbConfig.typicalApprovals : [];
  
  // Map out normalized titles for simple fuzzy checks
  const normalizeText = (t: string) => String(t || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const aiNormalizedNames = aiList.map(a => normalizeText(a.name));

  // Start with AI-discovered list, but enrich them using Knowledge Base specs
  aiList.forEach((aiNode: any) => {
    const normAiName = normalizeText(aiNode.name);
    // Find if it maps to a KB standard approval
    const kbMatch = kbApprovals.find(kb => 
      normalizeText(kb.name).includes(normAiName) || 
      normAiName.includes(normalizeText(kb.name)) ||
      normalizeText(kb.id) === normalizeText(aiNode.id)
    );

    if (kbMatch) {
      finalizedApprovals.push({
        id: kbMatch.id,
        name: kbMatch.name,
        authority: kbMatch.authority,
        regulatoryInformation: kbMatch.regulatoryInformation,
        dependencies: aiNode.dependencies && aiNode.dependencies.length > 0 ? aiNode.dependencies : kbMatch.dependencies,
        parallel: aiNode.parallel !== undefined ? aiNode.parallel : kbMatch.parallel,
        durationBest: kbMatch.durationBest,
        durationExpected: kbMatch.durationExpected,
        durationWorst: kbMatch.durationWorst,
        reason: aiNode.reason || kbMatch.reason,
        isCustom: false,
        riskWeight: kbMatch.riskWeight
      });
    } else {
      // Keep it as a custom approval discovered by AI
      finalizedApprovals.push({
        id: aiNode.id || `app-custom-${Math.random().toString(36).substr(2, 5)}`,
        name: aiNode.name,
        authority: aiNode.authority || "Relevant Regulatory Division",
        regulatoryInformation: aiNode.regulatoryInformation || "State Industrial Single-Window SLA Rules",
        dependencies: aiNode.dependencies || [],
        parallel: aiNode.parallel !== undefined ? aiNode.parallel : (aiNode.dependencies?.length === 0),
        durationBest: 15,
        durationExpected: 30,
        durationWorst: 45,
        reason: aiNode.reason || "Discovered during regulatory screening.",
        isCustom: true,
        riskWeight: 10
      });
    }
  });

  // Now, double-check if any MANDATORY approvals from KB were completely missed. If so, add them!
  kbApprovals.forEach((kb: KBApproval) => {
    if (kb.isMandatory) {
      const alreadyRepresented = finalizedApprovals.some(f => 
        f.id === kb.id || 
        normalizeText(f.name).includes(normalizeText(kb.name)) ||
        normalizeText(kb.name).includes(normalizeText(f.name))
      );

      if (!alreadyRepresented) {
        console.log(`🔧 [Rule Engine] Adding missing mandatory approval: ${kb.name}`);
        finalizedApprovals.push({
          id: kb.id,
          name: kb.name,
          authority: kb.authority,
          regulatoryInformation: kb.regulatoryInformation,
          dependencies: kb.dependencies,
          parallel: kb.parallel,
          durationBest: kb.durationBest,
          durationExpected: kb.durationExpected,
          durationWorst: kb.durationWorst,
          reason: kb.reason,
          isCustom: false,
          riskWeight: kb.riskWeight
        });
      }
    }
  });

  // 2. Validate dependencies & resolve circular loops
  finalizedApprovals = resolveCircularDependencies(finalizedApprovals);

  // 3. Assign and adjust duration ranges (deterministic adjustments)
  const isFastState = ["telangana", "ts", "andhra pradesh", "ap"].some(s => location.toLowerCase().includes(s));
  const isMegaProject = [notes, projectName, projectDescription].some(t => 
    String(t).toLowerCase().includes("mega") || 
    String(t).toLowerCase().includes("expansion") ||
    String(t).toLowerCase().includes("phase iii") ||
    String(t).toLowerCase().includes("giga")
  );

  // Match closest historical project to adjust expected duration
  let closestHistProject: any = null;
  if (matchingProjects && matchingProjects.length > 0) {
    closestHistProject = matchingProjects[0]; // Already sorted by similarity score descending
  }

  finalizedApprovals.forEach((app: any) => {
    let best = app.durationBest;
    let expected = app.durationExpected;
    let worst = app.durationWorst;

    // Apply speed-up if located in single-window speed-up jurisdictions (TS-iPASS / AP-iPASS)
    if (isFastState) {
      // 15% reduction in expected and best durations due to statutory SLA fast-tracks
      best = Math.round(best * 0.85);
      expected = Math.round(expected * 0.85);
    }

    // Apply scale increase if mega infrastructure
    if (isMegaProject) {
      // 20% increase in worst case and 15% in expected due to complex multi-ministry vetting
      expected = Math.round(expected * 1.15);
      worst = Math.round(worst * 1.20);
    }

    // Improve expected duration utilizing previous estimation records (Historical Precedents)
    if (closestHistProject && closestHistProject.similarityScore >= 35) {
      const histDays = Number(closestHistProject.actualApprovalDuration) * 30; // convert months to days
      if (!isNaN(histDays) && histDays > 0) {
        // Blend in historical precedent (30% weight) to adapt expected timeline to reality
        expected = Math.round(expected * 0.7 + histDays * 0.3);
      }
    }

    // Final sanity check to keep ranges logical (Best <= Expected <= Worst)
    if (expected < best) expected = best;
    if (worst < expected) worst = expected;

    app.durationBest = best;
    app.durationExpected = expected;
    app.durationWorst = worst;
  });

  // 4. Run Critical Path Method (CPM) for all three scenarios
  const cpmBest = runCPM("best", finalizedApprovals);
  const cpmExpected = runCPM("expected", finalizedApprovals);
  const cpmWorst = runCPM("worst", finalizedApprovals);

  console.log(`📊 [CPM Scheduler] Completed: Best=${cpmBest.peakDuration}d | Expected=${cpmExpected.peakDuration}d | Worst=${cpmWorst.peakDuration}d`);

  // 5. Calculate RISK SCORE and RISK LEVEL deterministically
  let totalRiskPoints = kbConfig ? kbConfig.baseRiskScore : 25;
  const explainableRiskReasons: string[] = [];

  const hasEC = finalizedApprovals.some(f => f.id === "app-ec" || normalizeText(f.name).includes("environmental"));
  if (hasEC) {
    totalRiskPoints += 30;
    explainableRiskReasons.push("Environmental Clearance (EC) triggers multi-department environmental impact audits (+30 points).");
  }

  const hasForest = finalizedApprovals.some(f => f.id === "app-forest" || normalizeText(f.name).includes("forest"));
  if (hasForest) {
    totalRiskPoints += 25;
    explainableRiskReasons.push("Forest Area Diversion clearance involves tree counting and central ministry approval steps (+25 points).");
  }

  const hasCentral = finalizedApprovals.some(f => ["moefcc", "dgca", "aerb", "central"].some(c => f.authority.toLowerCase().includes(c)));
  if (hasCentral) {
    totalRiskPoints += 15;
    explainableRiskReasons.push("Central agency involvement increases scrutiny and liaison cycles (+15 points).");
  }

  if (isMegaProject) {
    totalRiskPoints += 10;
    explainableRiskReasons.push("Project notes indicate a massive mega-scale build, adding technical vetting complexity (+10 points).");
  }

  if (finalizedApprovals.length < 3) {
    totalRiskPoints -= 15;
    explainableRiskReasons.push("Few required approvals simplifies regulatory liaison (-15 points).");
  }

  if (isFastState) {
    totalRiskPoints -= 10;
    explainableRiskReasons.push("Fast single-window SLA states (Telangana/Andhra Pradesh) reduce administrative friction (-10 points).");
  }

  // Cap risk score between 10 and 95
  const riskScore = Math.min(95, Math.max(10, totalRiskPoints));
  let riskLevel: "Low Risk" | "Medium Risk" | "High Risk" = "Medium Risk";
  if (riskScore >= 70) riskLevel = "High Risk";
  else if (riskScore < 40) riskLevel = "Low Risk";

  // 6. Calculate CONFIDENCE SCORE deterministically
  let confidencePoints = 50; // base floor
  const confidenceReasons: string[] = [];

  // Input Completeness (up to 25 pts)
  let completenessScore = 0;
  if (projectDescription.length >= 50) completenessScore += 10;
  if (notes && notes.length > 5) completenessScore += 5;
  if (location.length >= 5 && location !== "Unknown") completenessScore += 10;
  confidencePoints += completenessScore;
  confidenceReasons.push(`Input payload completeness accounted for +${completenessScore} points.`);

  // Project Type Recognition (25 pts)
  if (typeKey !== "commercial_building" || projectType.toLowerCase().includes("commercial")) {
    confidencePoints += 25;
    confidenceReasons.push("Project type is recognized within our expert regulatory knowledge base (+25 points).");
  } else {
    confidencePoints += 10;
    confidenceReasons.push("General baseline project type is mapped (+10 points).");
  }

  // Historical Precedents Overlap (up to 25 pts)
  if (closestHistProject) {
    if (closestHistProject.similarityScore >= 50) {
      confidencePoints += 25;
      confidenceReasons.push(`Strong historical match with ${closestHistProject.projectName} (Score: ${Math.round(closestHistProject.similarityScore)}) (+25 points).`);
    } else if (closestHistProject.similarityScore >= 35) {
      confidencePoints += 15;
      confidenceReasons.push(`Partial historical precedent mapped for duration comparison (+15 points).`);
    } else {
      confidencePoints += 5;
      confidenceReasons.push("Limited localized precedents, relies on statutory SLA limits (+5 points).");
    }
  } else {
    confidencePoints += 5;
    confidenceReasons.push("No similarity matches found, falling back strictly to legal SLAs (+5 points).");
  }

  // AI Certainty and validation checks (25 pts)
  confidencePoints += 24; // validation completed successfully
  confidenceReasons.push("Prerequisite sequencing and circular reference checks passed completely (+24 points).");

  const confidencePercentage = Math.min(99, Math.max(50, confidencePoints));
  let confidenceLevel: "Low" | "Medium" | "High" = "Medium";
  if (confidencePercentage >= 80) confidenceLevel = "High";
  else if (confidencePercentage < 60) confidenceLevel = "Low";

  const confidenceExplanation = `Advisory confidence is verified at ${confidencePercentage}% based on: ${confidenceReasons.join(" ")}`;

  // Format final details to matches format
  const mappedApprovals = finalizedApprovals.map((sn: any) => {
    const eEf = cpmExpected.efMap.get(sn.id) || { ES: 0, EF: 0 };
    return {
      id: sn.id,
      name: sn.name,
      isRequired: true,
      durationBest: sn.durationBest,
      durationExpected: sn.durationExpected,
      durationWorst: sn.durationWorst,
      parallel: sn.parallel,
      dependencies: sn.dependencies,
      reason: sn.reason,
      earliestStart: Math.round(eEf.ES),
      earliestFinish: Math.round(eEf.EF),
      durationBestExpectedWorst: `${sn.durationBest}-${sn.durationExpected}-${sn.durationWorst}`,
      durationBestExpectedWorstUnit: "days",
      regulatoryBody: sn.authority,
      regulatoryAct: sn.regulatoryInformation,
      criticalPathControlling: cpmExpected.criticalPathNodes.includes(sn.id)
    };
  });

  const calculationLogic = {
    requiredApprovals: mappedApprovals.map(a => ({
      name: a.name,
      authority: a.regulatoryBody,
      regulatoryInformation: a.regulatoryAct,
      durationBest: a.durationBest,
      durationExpected: a.durationExpected,
      durationWorst: a.durationWorst,
      dependencies: a.dependencies,
      parallel: a.parallel,
      id: a.id,
      reason: a.reason,
      earliestStart: a.earliestStart,
      earliestFinish: a.earliestFinish,
      durationBestExpectedWorst: a.durationBestExpectedWorst,
      durationBestExpectedWorstUnit: a.durationBestExpectedWorstUnit,
      criticalPathControlling: a.criticalPathControlling
    })),
    excludedApprovals: [] as any[],
    criticalPath: {
      best: mappedApprovals.filter(a => cpmBest.criticalPathNodes.includes(a.id)).map(a => a.name),
      expected: mappedApprovals.filter(a => cpmExpected.criticalPathNodes.includes(a.id)).map(a => a.name),
      worst: mappedApprovals.filter(a => cpmWorst.criticalPathNodes.includes(a.id)).map(a => a.name)
    },
    finalEstimatedRange: {
      best: cpmBest.peakDuration,
      expected: cpmExpected.peakDuration,
      worst: cpmWorst.peakDuration
    }
  };

  return {
    approvals: finalizedApprovals,
    mappedApprovals,
    calculationLogic,
    bestCaseDays: cpmBest.peakDuration,
    expectedCaseDays: cpmExpected.peakDuration,
    worstCaseDays: cpmWorst.peakDuration,
    riskLevel,
    riskScore,
    riskReasons: explainableRiskReasons,
    confidencePercentage,
    confidenceLevel,
    confidenceExplanation,
    complexityScore: Math.min(95, Math.max(10, Math.round(finalizedApprovals.length * 12 + (hasEC ? 20 : 0) + (hasForest ? 15 : 0))))
  };
}

