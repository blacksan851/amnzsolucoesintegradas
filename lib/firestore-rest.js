import firebaseConfig from '../firebase-applet-config.json';

const PROJECT_ID = firebaseConfig.projectId;
const DATABASE_ID = firebaseConfig.firestoreDatabaseId || '(default)';
const API_KEY = firebaseConfig.apiKey;

const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents`;

export function rawTimestamp(value) {
  if (typeof value === 'string' && value.length > 0) {
    return { __firestoreTimestamp: value };
  }
  return new Date();
}

function toFirestoreValue(val) {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'object' && typeof val.__firestoreTimestamp === 'string') {
    return { timestampValue: val.__firestoreTimestamp };
  }
  if (val instanceof Date) {
    return { timestampValue: val.toISOString() };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number') {
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (typeof val === 'string') {
    return { stringValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(val) {
  if (!val || typeof val !== 'object') return null;
  if ('nullValue' in val) return null;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('stringValue' in val) return val.stringValue;
  if ('arrayValue' in val) {
    const items = val.arrayValue?.values || [];
    return items.map((item) => fromFirestoreValue(item));
  }
  if ('mapValue' in val) {
    const out = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

export function decodeDocument(doc) {
  if (!doc || !doc.name) return null;
  const id = doc.name.split('/').pop();
  const data = {};
  const fields = doc.fields || {};
  for (const [k, v] of Object.entries(fields)) {
    data[k] = fromFirestoreValue(v);
  }
  return { id, ...data };
}

function encodeFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return fields;
}

function buildHeaders(idToken) {
  const headers = { 'Content-Type': 'application/json' };
  if (idToken) {
    headers.Authorization = `Bearer ${idToken}`;
  }
  return headers;
}

function buildUrl(path, idToken, extraQuery = '') {
  const sep = extraQuery ? '&' : '';
  if (idToken) {
    return `${FIRESTORE_BASE}/${path}${extraQuery ? `?${extraQuery}` : ''}`;
  }
  return `${FIRESTORE_BASE}/${path}?key=${encodeURIComponent(API_KEY)}${sep}${extraQuery}`;
}

export async function getFirestoreDoc(collectionPath, docId, idToken = null) {
  const safePath = `${collectionPath}/${encodeURIComponent(docId)}`;
  const res = await fetch(buildUrl(safePath, idToken), {
    method: 'GET',
    headers: buildHeaders(idToken),
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Firestore GET ${safePath} failed (${res.status}): ${errText}`);
  }
  const json = await res.json();
  return decodeDocument(json);
}

export async function listFirestoreCollection(collectionPath, idToken = null, pageSize = 100) {
  const res = await fetch(buildUrl(collectionPath, idToken, `pageSize=${pageSize}`), {
    method: 'GET',
    headers: buildHeaders(idToken),
    cache: 'no-store',
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Firestore LIST ${collectionPath} failed (${res.status}): ${errText}`);
  }
  const json = await res.json();
  return (json.documents || []).map(decodeDocument).filter(Boolean);
}

export async function runPublicStructuredQuery(collectionId, filters = [], idToken = null, max = 100) {
  const url = idToken
    ? `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents:runQuery`
    : `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents:runQuery?key=${encodeURIComponent(API_KEY)}`;

  const where =
    filters.length === 1
      ? {
          fieldFilter: {
            field: { fieldPath: filters[0].field },
            op: filters[0].op || 'EQUAL',
            value: toFirestoreValue(filters[0].value),
          },
        }
      : filters.length > 1
        ? {
            compositeFilter: {
              op: 'AND',
              filters: filters.map((f) => ({
                fieldFilter: {
                  field: { fieldPath: f.field },
                  op: f.op || 'EQUAL',
                  value: toFirestoreValue(f.value),
                },
              })),
            },
          }
        : undefined;

  const body = {
    structuredQuery: {
      from: [{ collectionId }],
      ...(where ? { where } : {}),
      limit: max,
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: buildHeaders(idToken),
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Firestore runQuery ${collectionId} failed (${res.status}): ${errText}`);
  }

  const rows = await res.json();
  return rows
    .filter((r) => r.document)
    .map((r) => decodeDocument(r.document))
    .filter(Boolean);
}

export async function commitFirestoreWrites(writes, idToken = null) {
  const url = idToken
    ? `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents:commit`
    : `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents:commit?key=${encodeURIComponent(API_KEY)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: buildHeaders(idToken),
    body: JSON.stringify({ writes }),
    cache: 'no-store',
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Firestore commit failed (${res.status}): ${errText}`);
  }
  return res.json();
}

export function buildCommitWrite({
  collectionPath,
  docId,
  data,
  serverTimeFields = [],
  createOnly = false,
  updateMaskFields = null,
}) {
  const docName = `projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents/${collectionPath}/${docId}`;
  const write = {
    update: {
      name: docName,
      fields: encodeFields(data),
    },
  };
  if (createOnly) {
    write.currentDocument = { exists: false };
  }
  if (Array.isArray(updateMaskFields) && updateMaskFields.length > 0) {
    write.updateMask = { fieldPaths: updateMaskFields };
  }
  if (serverTimeFields.length > 0) {
    write.updateTransforms = serverTimeFields.map((fieldPath) => ({
      fieldPath,
      setToServerValue: 'REQUEST_TIME',
    }));
  }
  return write;
}

export async function deleteFirestoreDoc(collectionPath, docId, idToken) {
  const safePath = `${collectionPath}/${encodeURIComponent(docId)}`;
  const res = await fetch(buildUrl(safePath, idToken), {
    method: 'DELETE',
    headers: buildHeaders(idToken),
    cache: 'no-store',
  });
  if (!res.ok && res.status !== 404) {
    const errText = await res.text();
    throw new Error(`Firestore DELETE ${safePath} failed (${res.status}): ${errText}`);
  }
  return true;
}
