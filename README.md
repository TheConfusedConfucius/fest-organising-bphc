<div align="center">

# Fest Organising BPHC


</div>

<div align="center">
One platform to run a campus fest.
</div>

---

## The Problem

Till now, fests have been hectic. Rough papers and tags, WhatsApp chats, spreadsheets, and a whole lot of headache.

This app is a prototype, an attempt to unify it all.

---

## Getting Started

You can either clone this repository, or run it in a Codespace.

**1. Clone the repo**

<pre>git clone &lt;repo-url&gt; cd fest-organising-bphc</pre>

**2. Set up the database**

<pre>sudo -u postgres createdb fest_organising_bphc sudo -u postgres psql -d fest_organising_bphc -f backend/database/schema.sql</pre>

**3. Set up environment variables**

Copy the example files and fill in your own values (database password, a random JWT secret):

<pre>cp backend/.env.example backend/.env cp frontend/.env.example frontend/.env</pre>

**4. Install dependencies**

<pre>npm install npm install --prefix backend npm install --prefix frontend</pre>

**5. Load demo data**

<pre>npm run seed --prefix backend</pre>

**6. Start the app**

<pre>npm run aarambh</pre>

This runs both the backend and frontend together (your own desktop, in this case, acts as the server).

**7. Open the frontend**

In your browser, open a new tab and go to:

<pre>localhost:5173</pre>

(or whichever port and URL you've set in your own <code>.env</code> file)

---

## Documentation

Further documentation, covering architecture, security, and AI disclosure, lives in the <code>/documents</code> folder of this repository.

<ul> <li>Architecture</li> <li>Security &amp; Failure Notes</li> <li>AI Disclosure</li> </ul>

---

<div align="center"> <sub>Built for the DADU Hackathon, Round 1 Inductions.</sub> </div>
<div align="center"> <sub> A prototype by Sirasani Eswar Sai Madhav, 2025A7PS0106H</sub> </div>
<div align="center"> <sub> GitHub: @TheConfusedConfucius</sub> </div>