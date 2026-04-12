# Fix Footer Links - Progress Tracker

## Task: Fix Quick Links, Portals, Company footer links in views/home/index.ejs

**Status**: 🔄 In Progress

### Step 1: Create this TODO ✅ **COMPLETE**

### Step 2: Fix href=\\\"#\\\" links ✅ **COMPLETE**
- Quick Links > Home: href=\\\"#\\\" → \\\"/\\\"
- Company > About: href=\\\"#\\\" → \\\"/about\\\" (or home)
- Company > Contact: href=\\\"#\\\" → \\\"/contact\\\"
- Company > Privacy: href=\\\"#\\\" → \\\"/privacy\\\"

### Step 3: Test ⏳ **PENDING**
- node server.js (kill existing port 3000 first if needed: killall node)
- Visit localhost:3000 - click footer links

**Note**: Portals already OK. /about etc may 404 - graceful handling assumed.

**Files**: views/home/index.ejs (inline footer)
