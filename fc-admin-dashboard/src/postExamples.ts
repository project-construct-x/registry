type Link = { id: string };
type ExampleSubject = {
  id: string;
  type: string;
  name: string;
  [key: string]: string | Link | Link[];
};

export interface PostExample {
  id: string;
  title: string;
  hint: string;
  group: string;
  credential: ReturnType<typeof credential>;
}

const NORTHWIND = "https://example.org/catalogue-demo/participants/northwind";
const HARBOUR = "https://example.org/catalogue-demo/participants/harbour-office";
const PORT_CALL = "https://example.org/catalogue-demo/offerings/port-call-api";
const BERTH = "https://example.org/catalogue-demo/resources/berth-schedule";
const TIDE = "https://example.org/catalogue-demo/offerings/tide-forecast";

const STEINWERK = "https://example.org/construct-x/participants/steinwerk-rhein";
const PASSPORT = "https://example.org/construct-x/data/element-passport";
const BATCH = "https://example.org/construct-x/data/delivery-batch-240";
const CATALOGUE = "https://example.org/construct-x/data/product-catalogue";

/**
 * Terms are inlined so they survive expansion when a remote vocabulary is not
 * loaded. Names use schema.org/name, which the explorer prints on the bubble.
 * Links are identifiers shared across this set, so storing the set draws edges.
 * Short literals show up beside a bubble once it is opened.
 */
const CONTEXT = [
  "https://www.w3.org/ns/credentials/v2",
  {
    name: "https://schema.org/name",
    description: "https://schema.org/description",
    country: "https://schema.org/addressCountry",
    LegalPerson: "https://w3id.org/gaia-x/2511#LegalPerson",
    ServiceOffering: "https://w3id.org/gaia-x/2511#ServiceOffering",
    DataProduct: "https://w3id.org/gaia-x/2511#DataProduct",
    DataProductCatalogue: "https://w3id.org/gaia-x/2511#DataProductCatalogue",
    Resource: "https://w3id.org/gaia-x/2511#Resource",
    registrationNumber: "https://w3id.org/gaia-x/2511#registrationNumber",
    keyword: "https://w3id.org/gaia-x/2511#keyword",
    subOrganisation: { "@id": "https://w3id.org/gaia-x/2511#subOrganisation", "@type": "@id" },
    providedBy: { "@id": "https://w3id.org/gaia-x/2511#providedBy", "@type": "@id" },
    aggregationOf: { "@id": "https://w3id.org/gaia-x/2511#aggregationOf", "@type": "@id" },
    operatedBy: { "@id": "https://w3id.org/gaia-x/2511#operatedBy", "@type": "@id" },
    dependsOn: { "@id": "https://w3id.org/gaia-x/2511#dependsOn", "@type": "@id" }
  }
];

function credential(
  id: string,
  subject: ExampleSubject,
  space = "catalogue-demo",
  issuer = "did:web:example.org"
) {
  return {
    "@context": CONTEXT,
    id: `https://example.org/${space}/credentials/${id}`,
    type: ["VerifiableCredential", subject.type],
    issuer,
    validFrom: "2026-01-01T00:00:00Z",
    credentialSubject: subject
  };
}

function cx(id: string, subject: ExampleSubject) {
  return credential(id, subject, "construct-x", "did:web:steinwerk.example");
}

export const POST_EXAMPLES: PostExample[] = [
  {
    id: "northwind",
    group: "Port demo",
    title: "Northwind Logistics",
    hint: "Northwind is a legal person. Its country is a text value, so it appears in a grey bubble. The subOrganisation field holds an ID, so its arrow leads to Harbour Office.",
    credential: credential("northwind", {
      id: NORTHWIND,
      type: "LegalPerson",
      name: "Northwind Logistics",
      description: "Port operator in Hamburg",
      registrationNumber: "HRB 120440",
      country: "Germany",
      subOrganisation: { id: HARBOUR }
    })
  },
  {
    id: "harbour-office",
    group: "Port demo",
    title: "Harbour Office",
    hint: "Harbour Office has no outgoing links to other subjects. Northwind and Berth Schedule both refer to its ID. Their credentials explain the incoming arrows.",
    credential: credential("harbour-office", {
      id: HARBOUR,
      type: "LegalPerson",
      name: "Harbour Office",
      description: "Hamburg office of Northwind",
      registrationNumber: "HRB 44012",
      country: "Germany"
    })
  },
  {
    id: "port-call-api",
    group: "Port demo",
    title: "Port Call API",
    hint: "Port Call API connects a provider to a resource. Follow providedBy to Northwind Logistics or aggregationOf to Berth Schedule.",
    credential: credential("port-call-api", {
      id: PORT_CALL,
      type: "ServiceOffering",
      name: "Port Call API",
      description: "Berth and arrival times",
      keyword: "logistics",
      providedBy: { id: NORTHWIND },
      aggregationOf: { id: BERTH }
    })
  },
  {
    id: "berth-schedule",
    group: "Port demo",
    title: "Berth Schedule",
    hint: "The operatedBy field points to Harbour Office. The incoming arrow from Port Call API shows which service uses this schedule.",
    credential: credential("berth-schedule", {
      id: BERTH,
      type: "Resource",
      name: "Berth Schedule",
      description: "Hourly berth slots",
      keyword: "schedule",
      operatedBy: { id: HARBOUR }
    })
  },
  {
    id: "tide-forecast",
    group: "Port demo",
    title: "Tide Forecast",
    hint: "Tide Forecast depends on Port Call API. Compare dependsOn with providedBy to distinguish the service it needs from the office that provides it.",
    credential: credential("tide-forecast", {
      id: TIDE,
      type: "ServiceOffering",
      name: "Tide Forecast",
      description: "Live tide heights",
      keyword: "weather",
      providedBy: { id: HARBOUR },
      dependsOn: { id: PORT_CALL }
    })
  },
  {
    id: "steinwerk",
    group: "Construct-X",
    title: "Steinwerk Rhein",
    hint: "Steinwerk Rhein is a legal person. Its country and registration number are text values. The incoming arrows come from two credentials that name it as their provider.",
    credential: cx("steinwerk", {
      id: STEINWERK,
      type: "LegalPerson",
      name: "Steinwerk Rhein",
      description: "Precast plant in Cologne",
      registrationNumber: "HRB 90310",
      country: "Germany"
    })
  },
  {
    id: "element-passport",
    group: "Construct-X",
    title: "Element Passport",
    hint: "Element Passport describes the mix and carbon data for a precast element. Its providedBy field repeats the ID of Steinwerk Rhein, linking the product to its provider.",
    credential: cx("element-passport", {
      id: PASSPORT,
      type: "DataProduct",
      name: "Element Passport",
      description: "Mix and carbon data",
      keyword: "concrete",
      providedBy: { id: STEINWERK }
    })
  },
  {
    id: "delivery-batch",
    group: "Construct-X",
    title: "Delivery Batch",
    hint: "Delivery Batch 240 uses dependsOn to link the delivery to Element Passport. Follow the arrow to find the product data for the delivered elements.",
    credential: cx("delivery-batch", {
      id: BATCH,
      type: "Resource",
      name: "Delivery Batch 240",
      description: "Elements for site 240",
      keyword: "batch",
      dependsOn: { id: PASSPORT }
    })
  },
  {
    id: "product-catalogue",
    group: "Construct-X",
    title: "Product Catalogue",
    hint: "Product Catalogue groups two assets. Each ID in aggregationOf creates a separate arrow, one to Element Passport and one to Delivery Batch 240.",
    credential: cx("product-catalogue", {
      id: CATALOGUE,
      type: "DataProductCatalogue",
      name: "Product Catalogue",
      description: "Lists published data",
      keyword: "catalogue",
      providedBy: { id: STEINWERK },
      aggregationOf: [{ id: PASSPORT }, { id: BATCH }]
    })
  }
];

export const EXAMPLE_GROUPS = [...new Set(POST_EXAMPLES.map((item) => item.group))];

// Map the built-in samples' compact terms only. This preview does not expand arbitrary JSON-LD.
export function exampleTriples(examples: PostExample[]) {
  return examples.flatMap(({ credential: { credentialSubject } }) => {
    const { id, ...claims } = credentialSubject;
    return Object.entries(claims).flatMap(([predicate, value]) =>
      (Array.isArray(value) ? value : [value]).map(item => ({
        subject: id,
        predicate,
        object: typeof item === "string" ? item : item.id
      }))
    );
  });
}
