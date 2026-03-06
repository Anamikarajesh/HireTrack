"""Quick integration test for all HireTrack API endpoints."""
import httpx
import sys
import random
import string

base = "http://localhost:8000"
passed = 0
failed = 0
rand = ''.join(random.choices(string.ascii_lowercase, k=5))
test_email = f"test_{rand}@hiretrack.com"


def test(name, condition, detail=""):
    global passed, failed
    if condition:
        passed += 1
        print(f"  ✓ {name}")
    else:
        failed += 1
        print(f"  ✗ {name} — {detail}")


print("\n🔍 Testing HireTrack API...\n")

# Health check
r = httpx.get(f"{base}/")
test("Health check", r.status_code == 200)

# Register
r = httpx.post(f"{base}/auth/register", json={
    "email": test_email, "password": "secret123", "name": "Test User"
})
test("Register", r.status_code == 201, f"got {r.status_code}: {r.text[:200]}")

# Login
r = httpx.post(f"{base}/auth/login", json={
    "email": test_email, "password": "secret123"
})
test("Login", r.status_code == 200 and "access_token" in r.json())
token = r.json().get("access_token", "")
headers = {"Authorization": f"Bearer {token}"}

# Get me
r = httpx.get(f"{base}/auth/me", headers=headers)
test("Get current user", r.status_code == 200 and r.json()["name"] == "Test User")

# Create profile
r = httpx.post(f"{base}/profile", headers=headers, json={
    "skills": ["Python", "Angular"], "preferred_roles": ["SWE Intern"],
    "experience_level": "entry", "locations": ["Remote"], "min_salary": 50000
})
test("Create profile", r.status_code == 200, f"got {r.status_code}: {r.text[:200]}")

# Get profile
r = httpx.get(f"{base}/profile", headers=headers)
test("Get profile", r.status_code == 200 and "Python" in r.json()["skills"])

# Create jobs
r = httpx.post(f"{base}/jobs", headers=headers, json={
    "company": "Google", "role": "SWE Intern", "location": "MTV", "status": "saved"
})
test("Create job", r.status_code == 201)
job_id = r.json()["id"]

r = httpx.post(f"{base}/jobs", headers=headers, json={
    "company": "Microsoft", "role": "SDE", "status": "applied", "source": "linkedin"
})
test("Create second job", r.status_code == 201)

# List jobs
r = httpx.get(f"{base}/jobs", headers=headers)
test("List all jobs", r.status_code == 200 and len(r.json()) >= 2)

# Filter jobs
r = httpx.get(f"{base}/jobs?status=saved", headers=headers)
test("Filter jobs by status", r.status_code == 200 and len(r.json()) == 1)

# Get single job
r = httpx.get(f"{base}/jobs/{job_id}", headers=headers)
test("Get single job", r.status_code == 200 and r.json()["company"] == "Google")

# Update job
r = httpx.put(f"{base}/jobs/{job_id}", headers=headers, json={"notes": "Great opportunity"})
test("Update job", r.status_code == 200 and r.json()["notes"] == "Great opportunity")

# Patch status (Kanban move)
r = httpx.patch(f"{base}/jobs/{job_id}/status", headers=headers, json={"status": "interview"})
test("Patch status (Kanban)", r.status_code == 200 and r.json()["status"] == "interview")

# Create interview
r = httpx.post(f"{base}/jobs/{job_id}/interviews", headers=headers, json={
    "round_name": "Phone Screen", "outcome": "pending"
})
test("Create interview", r.status_code == 201)
interview_id = r.json()["id"]

# List interviews
r = httpx.get(f"{base}/jobs/{job_id}/interviews", headers=headers)
test("List interviews", r.status_code == 200 and len(r.json()) == 1)

# Update interview
r = httpx.put(f"{base}/interviews/{interview_id}", headers=headers, json={"outcome": "passed"})
test("Update interview", r.status_code == 200 and r.json()["outcome"] == "passed")

# Discover (mock mode)
r = httpx.post(f"{base}/discover", headers=headers)
test("Discover jobs (mock)", r.status_code == 200 and len(r.json()) >= 6)
if r.status_code == 200 and len(r.json()) > 0:
    disc_id = r.json()[0]["id"]

    # Save discovered job
    r2 = httpx.post(f"{base}/discover/save", headers=headers, json={"discovered_job_id": disc_id})
    test("Save discovered job", r2.status_code == 200)

    # Dismiss discovered job
    if len(r.json()) > 1:
        r3 = httpx.post(f"{base}/discover/dismiss", headers=headers, json={"discovered_job_id": r.json()[1]["id"]})
        test("Dismiss discovered job", r3.status_code == 200)

# Stats
r = httpx.get(f"{base}/stats", headers=headers)
test("Get stats", r.status_code == 200 and "total_jobs" in r.json())

# Delete job
r = httpx.delete(f"{base}/jobs/{job_id}", headers=headers)
test("Delete job", r.status_code == 204)

# Auth guard (no token)
r = httpx.get(f"{base}/jobs")
test("Auth guard (reject)", r.status_code == 401)

print(f"\n{'='*40}")
print(f"Results: {passed} passed, {failed} failed")
print(f"{'='*40}")
sys.exit(0 if failed == 0 else 1)
