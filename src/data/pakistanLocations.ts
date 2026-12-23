export const pakistanProvinces: Record<string, string[]> = {
  "Punjab": [
    "Khanewal",
    "Lahore",
    "Multan",
    "Faisalabad",
    "Rawalpindi",
    "Gujranwala",
    "Sialkot",
    "Bahawalpur",
    "Sahiwal",
    "Sargodha",
    "Vehari",
    "Sheikhupura",
    "Gujrat",
    "Kasur",
    "Rahim Yar Khan",
    "Okara",
    "D.G. Khan",
    "Muzaffargarh",
    "Mandi Bahauddin",
    "Toba Tek Singh",
    "Jhang",
    "Khushab",
    "Mianwali",
    "Lodhran",
    "Bhakkar",
    "Bahawalnagar",
    "Pakpattan",
    "Chakwal",
    "Attock",
    "Jhelum",
    "Chiniot",
    "Hafizabad",
    "Narowal",
    "Rajanpur",
    "Ahmedpur East"
  ],
  "Sindh": [
    "Karachi",
    "Hyderabad",
    "Sukkur",
    "Larkana",
    "Nawabshah",
    "Mirpur Khas",
    "Badin",
    "Ghotki",
    "Jacobabad",
    "Jamshoro",
    "Kashmore",
    "Matiari",
    "Naushahro Feroze",
    "Shikarpur",
    "Tando Allahyar",
    "Tando Muhammad Khan",
    "Tharparkar",
    "Umerkot"
  ],
  "KPK": [
    "Peshawar",
    "Mardan",
    "Abbottabad",
    "Swat",
    "D.I. Khan",
    "Kohat",
    "Bannu",
    "Haripur",
    "Swabi",
    "Charsadda",
    "Nowshera",
    "Chitral",
    "Tank"
  ],
  "Balochistan": [
    "Quetta",
    "Gwadar",
    "Khuzdar",
    "Lasbela",
    "Mastung",
    "Sibi",
    "Zhob"
  ],
  "Islamabad": [
    "Islamabad Capital Territory"
  ],
  "AJK & GB": [
    "Muzaffarabad",
    "Mirpur",
    "Rawalakot",
    "Gilgit",
    "Skardu",
    "Hunza"
  ]
};

export const cityTehsils: Record<string, string[]> = {
  "Khanewal": [
    "Khanewal City",
    "Kabirwala",
    "Mian Channu",
    "Jahanian",
    "Abdul Hakeem"
  ],
  "Multan": [
    "Multan City",
    "Multan Cantt",
    "Shujabad",
    "Jalalpur Pirwala"
  ],
  "Lahore": [
    "Gulberg",
    "Model Town",
    "DHA",
    "Johar Town",
    "Allama Iqbal Town",
    "Shahdara",
    "Cantt"
  ],
  "Faisalabad": [
    "Faisalabad City",
    "Jaranwala",
    "Samundri",
    "Tandlianwala"
  ],
  "Rawalpindi": [
    "Cantt",
    "Saddar",
    "Satellite Town",
    "Gujar Khan",
    "Taxila"
  ],
  "Karachi": [
    "Saddar",
    "Gulshan-e-Iqbal",
    "Korangi",
    "Clifton",
    "North Nazimabad",
    "Malir"
  ]
};

export const nearbyCities: Record<string, string[]> = {
  "Khanewal": [
    "Multan",
    "Vehari",
    "Sahiwal",
    "Toba Tek Singh",
    "Lodhran",
    "Jhang"
  ],
  "Multan": [
    "Khanewal",
    "Muzaffargarh",
    "Lodhran",
    "Bahawalpur",
    "Vehari"
  ],
  "Lahore": [
    "Sheikhupura",
    "Kasur",
    "Gujranwala",
    "Okara"
  ],
  "Faisalabad": [
    "Chiniot",
    "Toba Tek Singh",
    "Jhang",
    "Sheikhupura"
  ],
  "Sahiwal": [
    "Okara",
    "Pakpattan",
    "Khanewal",
    "Vehari"
  ],
  "Vehari": [
    "Khanewal",
    "Lodhran",
    "Bahawalnagar",
    "Pakpattan"
  ],
  "Rawalpindi": [
    "Islamabad Capital Territory",
    "Attock",
    "Chakwal",
    "Jhelum"
  ],
  "Islamabad Capital Territory": [
    "Rawalpindi",
    "Haripur",
    "Abbottabad"
  ]
};

export const bloodCompatibility: Record<string, { canGiveTo: string[]; canReceiveFrom: string[]; tag: string }> = {
  "O-": {
    canGiveTo: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    canReceiveFrom: ["O-"],
    tag: "Universal Donor (can donate to all blood types)"
  },
  "O+": {
    canGiveTo: ["O+", "A+", "B+", "AB+"],
    canReceiveFrom: ["O+", "O-"],
    tag: "Most Requested Blood Group"
  },
  "A-": {
    canGiveTo: ["A-", "A+", "AB-", "AB+"],
    canReceiveFrom: ["A-", "O-"],
    tag: "Rare Blood Group"
  },
  "A+": {
    canGiveTo: ["A+", "AB+"],
    canReceiveFrom: ["A+", "A-", "O+", "O-"],
    tag: "Commonly Available Blood Group"
  },
  "B-": {
    canGiveTo: ["B-", "B+", "AB-", "AB+"],
    canReceiveFrom: ["B-", "O-"],
    tag: "Rare Blood Group"
  },
  "B+": {
    canGiveTo: ["B+", "AB+"],
    canReceiveFrom: ["B+", "B-", "O+", "O-"],
    tag: "Most Common Blood Group in Pakistan"
  },
  "AB-": {
    canGiveTo: ["AB-", "AB+"],
    canReceiveFrom: ["AB-", "A-", "B-", "O-"],
    tag: "Very Rare Blood Group"
  },
  "AB+": {
    canGiveTo: ["AB+"],
    canReceiveFrom: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    tag: "Universal Recipient (can receive from all blood types)"
  }
};

export function findProvinceForCity(cityName: string): string | null {
  const target = cityName.trim().toLowerCase();
  for (const [province, cities] of Object.entries(pakistanProvinces)) {
    if (cities.some((c) => c.toLowerCase() === target)) {
      return province;
    }
  }
  return null;
}
