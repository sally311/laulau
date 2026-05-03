# LAULAU Database Schema Documentation

## MongoDB Collections Schema

### 1. Users Collection

Stores user account information and authentication credentials.

```javascript
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["firstName", "lastName", "phone", "password"],
      properties: {
        _id: { bsonType: "objectId" },
        firstName: {
          bsonType: "string",
          description: "User first name - required"
        },
        lastName: {
          bsonType: "string",
          description: "User last name - required"
        },
        phone: {
          bsonType: "string",
          description: "Unique phone number - required"
        },
        email: {
          bsonType: "string",
          description: "User email address - optional"
        },
        companyName: {
          bsonType: "string",
          description: "Company or business name - optional"
        },
        password: {
          bsonType: "string",
          description: "Hashed password - required"
        },
        country: {
          enum: ["Senegal", "Ivory Coast", "Other"],
          description: "Country - defaults to Senegal"
        },
        documents: {
          bsonType: "array",
          items: { bsonType: "objectId" },
          description: "Array of document references"
        },
        createdAt: {
          bsonType: "date",
          description: "Account creation timestamp"
        },
        updatedAt: {
          bsonType: "date",
          description: "Last update timestamp"
        }
      }
    }
  }
});

// Create indexes for users collection
db.users.createIndex({ phone: 1 }, { unique: true });
db.users.createIndex({ email: 1 }, { unique: true, sparse: true });
db.users.createIndex({ createdAt: 1 });
```

### 2. Documents Collection

Stores all generated documents (Business Plans, Invoices, Quotes, Contracts).

```javascript
db.createCollection("documents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "type", "title", "number", "content"],
      properties: {
        _id: { bsonType: "objectId" },
        userId: {
          bsonType: "objectId",
          description: "Reference to user who created the document"
        },
        type: {
          enum: ["BusinessPlan", "Invoice", "Quote", "Contract"],
          description: "Type of document"
        },
        title: {
          bsonType: "string",
          description: "Document title"
        },
        number: {
          bsonType: "string",
          description: "Document reference number (BP-001, FAC-001, etc.)"
        },
        content: {
          bsonType: "string",
          description: "Full document content text"
        },
        metadata: {
          bsonType: "object",
          properties: {
            clientName: { bsonType: "string" },
            clientEmail: { bsonType: "string" },
            clientPhone: { bsonType: "string" },
            amount: { bsonType: "double" },
            currency: { bsonType: "string" },
            country: { bsonType: "string" },
            status: {
              enum: ["draft", "generated", "signed", "sent"],
              description: "Document status"
            }
          }
        },
        pdfPath: {
          bsonType: "string",
          description: "Path to generated PDF file - optional"
        },
        signatures: {
          bsonType: "array",
          items: {
            bsonType: "object",
            properties: {
              name: { bsonType: "string" },
              date: { bsonType: "date" },
              signatureData: { bsonType: "string" }
            }
          },
          description: "Array of signatures"
        },
        isSent: {
          bsonType: "object",
          properties: {
            email: { bsonType: "bool" },
            whatsapp: { bsonType: "bool" }
          },
          description: "Track if document was sent via email/WhatsApp"
        },
        createdAt: {
          bsonType: "date",
          description: "Document creation timestamp"
        },
        updatedAt: {
          bsonType: "date",
          description: "Last update timestamp"
        }
      }
    }
  }
});

// Create indexes for documents collection
db.documents.createIndex({ userId: 1 });
db.documents.createIndex({ type: 1 });
db.documents.createIndex({ createdAt: -1 });
db.documents.createIndex({ "metadata.status": 1 });
db.documents.createIndex({ userId: 1, type: 1, createdAt: -1 });
```

---

## Relationships

### User → Documents (One-to-Many)

```
User (1) ────→ (Many) Documents
         creates
```

- One user can create multiple documents
- Each document must belong to exactly one user
- Implemented via `userId` reference in Documents collection

---

## Typical Document Examples

### Business Plan Document

```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("..."),
  "type": "BusinessPlan",
  "title": "Business Plan - Tech Startup",
  "number": "BP-2026-001",
  "content": "# Business Plan\n\n## Executive Summary\n...",
  "metadata": {
    "clientName": "John Doe",
    "clientEmail": "john@example.com",
    "clientPhone": "+221771234567",
    "country": "Senegal",
    "status": "generated"
  },
  "pdfPath": "/uploads/userId/BusinessPlan_Tech_Startup_1714520000.pdf",
  "signatures": [],
  "isSent": {
    "email": false,
    "whatsapp": false
  },
  "createdAt": ISODate("2026-05-01T10:30:00Z"),
  "updatedAt": ISODate("2026-05-01T10:30:00Z")
}
```

### Invoice Document

```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("..."),
  "type": "Invoice",
  "title": "Invoice FAC-2026-001",
  "number": "FAC-2026-001",
  "content": "FACTURE\n\nNuméro: FAC-2026-001\n...",
  "metadata": {
    "clientName": "ABC Enterprise",
    "clientEmail": "contact@abc.com",
    "clientPhone": "+221761234567",
    "amount": 500000,
    "currency": "XOF",
    "country": "Senegal",
    "status": "generated"
  },
  "pdfPath": "/uploads/userId/Invoice_FAC-2026-001_1714520100.pdf",
  "signatures": [
    {
      "name": "Jane Smith",
      "date": ISODate("2026-05-02T14:20:00Z"),
      "signatureData": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA..."
    }
  ],
  "isSent": {
    "email": true,
    "whatsapp": false
  },
  "createdAt": ISODate("2026-05-01T10:35:00Z"),
  "updatedAt": ISODate("2026-05-02T14:20:00Z")
}
```

### Quote Document

```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("..."),
  "type": "Quote",
  "title": "Quote DEV-2026-001",
  "number": "DEV-2026-001",
  "content": "DEVIS\n\nNuméro: DEV-2026-001\n...",
  "metadata": {
    "clientName": "Client XYZ",
    "clientEmail": "client@xyz.com",
    "clientPhone": "+225701234567",
    "amount": 2500000,
    "currency": "XOF",
    "country": "Ivory Coast",
    "status": "sent"
  },
  "pdfPath": "/uploads/userId/Quote_DEV-2026-001_1714520200.pdf",
  "signatures": [],
  "isSent": {
    "email": true,
    "whatsapp": true
  },
  "createdAt": ISODate("2026-05-01T11:00:00Z"),
  "updatedAt": ISODate("2026-05-01T15:45:00Z")
}
```

### Contract Document

```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("..."),
  "type": "Contract",
  "title": "Service Contract - Client ABC",
  "number": "CT-2026-001",
  "content": "CONTRAT DE SERVICE\n\n...",
  "metadata": {
    "clientName": "Client ABC",
    "clientEmail": "legal@abc.com",
    "clientPhone": "+221721234567",
    "amount": 10000000,
    "currency": "XOF",
    "country": "Senegal",
    "status": "signed"
  },
  "pdfPath": "/uploads/userId/Contract_Service_2026_1714520300.pdf",
  "signatures": [
    {
      "name": "John Doe",
      "date": ISODate("2026-05-03T10:15:00Z"),
      "signatureData": "data:image/png;base64,..."
    },
    {
      "name": "Client Representative",
      "date": ISODate("2026-05-03T14:30:00Z"),
      "signatureData": "data:image/png;base64,..."
    }
  ],
  "isSent": {
    "email": true,
    "whatsapp": false
  },
  "createdAt": ISODate("2026-05-01T12:00:00Z"),
  "updatedAt": ISODate("2026-05-03T14:30:00Z")
}
```

---

## Query Examples

### Get all documents for a user

```javascript
db.documents.find({ userId: ObjectId("...") }).sort({ createdAt: -1 });
```

### Get all invoices for a user

```javascript
db.documents.find({ 
  userId: ObjectId("..."), 
  type: "Invoice" 
}).sort({ createdAt: -1 });
```

### Get all signed documents

```javascript
db.documents.find({ 
  userId: ObjectId("..."), 
  "metadata.status": "signed" 
});
```

### Get documents sent via email

```javascript
db.documents.find({ 
  userId: ObjectId("..."), 
  "isSent.email": true 
});
```

### Get documents created in last 30 days

```javascript
db.documents.find({
  userId: ObjectId("..."),
  createdAt: {
    $gte: new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000)
  }
}).sort({ createdAt: -1 });
```

### Count documents by type

```javascript
db.documents.aggregate([
  { $match: { userId: ObjectId("...") } },
  { $group: { _id: "$type", count: { $sum: 1 } } }
]);
```

---

## Backup and Restore

### Backup MongoDB

```bash
# Local MongoDB
mongodump --db laulau_db --out /backup/laulau_backup

# MongoDB Atlas
mongodump --uri "mongodb+srv://user:pass@cluster.mongodb.net/laulau_db" --out /backup/laulau_backup
```

### Restore MongoDB

```bash
# Local MongoDB
mongorestore /backup/laulau_backup

# MongoDB Atlas
mongorestore --uri "mongodb+srv://user:pass@cluster.mongodb.net/" /backup/laulau_backup
```

---

## Performance Optimization

### Recommended Indexes (already created above)

```javascript
// Users collection
db.users.createIndex({ phone: 1 }, { unique: true });
db.users.createIndex({ email: 1 }, { unique: true, sparse: true });
db.users.createIndex({ createdAt: 1 });

// Documents collection
db.documents.createIndex({ userId: 1 });
db.documents.createIndex({ type: 1 });
db.documents.createIndex({ createdAt: -1 });
db.documents.createIndex({ "metadata.status": 1 });
db.documents.createIndex({ userId: 1, type: 1, createdAt: -1 });
```

### Analysis Queries

```javascript
// Explain query plan
db.documents.find({ userId: ObjectId("...") }).explain("executionStats");

// Find slow queries
db.setProfilingLevel(1, { slowms: 100 });
db.system.profile.find().sort({ ts: -1 }).limit(5).pretty();
```

---

## Migration Guide

If migrating from SQL or another MongoDB instance:

1. Export data from source
2. Transform to match schema above
3. Import to new MongoDB instance
4. Verify data integrity
5. Create indexes
6. Update application connection string
7. Test all functionality

---

**Last Updated**: May 2026  
**Schema Version**: 1.0.0
