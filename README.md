# 🛡️ KYC/AML Compliance Agent Dashboard

**Automated KYC & AML Review Interface using AI**  
A secure, modern, and intuitive dashboard for banking compliance teams to upload, analyze, and review Know-Your-Customer (KYC) documents and Anti-Money Laundering (AML) risk flags. Powered by Gemini and built with TypeScript, Next.js, and Tailwind CSS.

---

## 🚀 Features

### 📂 File Upload & Preview
- Drag & drop interface for:
  - KYC documents (PDFs, JPG/PNG)
  - Transaction logs (CSV)
- Real-time upload progress indicator
- Preview panel for document validation

### 🧠 AI-Powered Compliance Analysis
- Integrates with Gemini API to:
  - Analyze KYC documents
  - Check document completeness
  - Detect potential AML red flags
  - Generate reasoning summary
- Outputs structured compliance results

### 📊 Results Panel
- ✅ KYC Status: **Passed / Failed** with reasons
- ⚠️ AML Risk Score: **Low / Medium / High**
- 💬 Reasoning Summary from AI
- 🧾 Downloadable compliance report

### 🔍 Admin Dashboard
- Filterable list of customers by:
  - Risk score
  - KYC status
- Admin actions: **Approve / Escalate**
- Reviewer comments and audit logs

### 📜 Audit Trail
- Tracks each submission with:
  - Upload timestamps
  - Reviewer decisions
  - AI analysis logs

---

## 🛠️ Tech Stack

- **Framework**: React (TypeScript) + Next.js + Genkit
- **UI Library**: Tailwind CSS
- **Icons**: Lucide + Custom Risk Icons
- **Fonts**: Inter (Modern, Sans-serif)
- **Animations**: Framer Motion (for transitions, load states)
- **AI**: Google Gemini API

---

## ⚙️ Getting Started

### Prerequisites
- Node.js v18+ 
- Gemini API Key
- npm or yarn

### 🔧 Setup Instructions

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd KYCComplianceAgent
npm install
npm run dev
```

#### 2. Environment Variables

Create a `.env` file in your project root:

```env
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
```

#### 3. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000` (or the port specified in your configuration).

---

## 🖼️ UI Preview

| Upload Panel | Results Panel | Admin Dashboard |
|--------------|---------------|-----------------|
| Drag & Drop, Progress Bar | AI-based Risk Score + Reasoning | Filterable, Reviewer Controls |

---

## 📄 License

MIT License. See LICENSE for details.

---

## 🤖 Powered By

- **Gemini** - AI-powered analysis
- **Next.js + Genkit** - Full-stack framework
- **Tailwind CSS** - Modern UI styling
