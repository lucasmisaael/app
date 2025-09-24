#!/usr/bin/env python3
"""
Comprehensive BabyTrack Backend API Test Suite
Tests all CRUD operations for feeding, diaper, sleep, health records and analytics
"""

import requests
import json
from datetime import datetime, timezone, timedelta
import time
import sys

# Get backend URL from environment
BACKEND_URL = "https://babytrack-1.preview.emergentagent.com/api"

class BabyTrackAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        self.test_results = []
        self.created_records = {
            'feeding': [],
            'diaper': [],
            'sleep': [],
            'health': []
        }
    
    def log_test(self, test_name, success, message="", response_data=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'response_data': response_data
        })
    
    def make_request(self, method, endpoint, data=None, params=None):
        """Make HTTP request with error handling"""
        url = f"{self.base_url}{endpoint}"
        try:
            if method.upper() == 'GET':
                response = self.session.get(url, params=params)
            elif method.upper() == 'POST':
                response = self.session.post(url, json=data)
            elif method.upper() == 'PUT':
                response = self.session.put(url, json=data)
            elif method.upper() == 'DELETE':
                response = self.session.delete(url)
            
            return response
        except requests.exceptions.RequestException as e:
            print(f"Request failed: {e}")
            return None
    
    def test_health_check(self):
        """Test basic API health check"""
        print("\n=== TESTING BASIC HEALTH CHECK ===")
        
        response = self.make_request('GET', '/')
        if response and response.status_code == 200:
            data = response.json()
            if "BabyTrack API" in data.get("message", ""):
                self.log_test("Health Check", True, f"API responding: {data['message']}")
                return True
            else:
                self.log_test("Health Check", False, f"Unexpected response: {data}")
        else:
            self.log_test("Health Check", False, f"API not responding. Status: {response.status_code if response else 'No response'}")
        return False
    
    def test_feeding_api(self):
        """Test complete Feeding API CRUD operations"""
        print("\n=== TESTING FEEDING API ===")
        
        # Test 1: Create breast_left feeding
        feeding_data = {
            "type": "breast_left",
            "duration": 15,
            "notes": "Morning feeding session"
        }
        
        response = self.make_request('POST', '/feeding', feeding_data)
        if response and response.status_code == 200:
            feeding_record = response.json()
            feeding_id = feeding_record.get('id')
            if feeding_id:
                self.created_records['feeding'].append(feeding_id)
                self.log_test("Create Breast Left Feeding", True, f"Created feeding with ID: {feeding_id}")
            else:
                self.log_test("Create Breast Left Feeding", False, "No ID returned in response")
                return False
        else:
            self.log_test("Create Breast Left Feeding", False, f"Failed to create feeding. Status: {response.status_code if response else 'No response'}")
            return False
        
        # Test 2: Create bottle feeding
        bottle_data = {
            "type": "bottle",
            "duration": 20,
            "amount": 120,
            "notes": "Formula feeding"
        }
        
        response = self.make_request('POST', '/feeding', bottle_data)
        if response and response.status_code == 200:
            bottle_record = response.json()
            bottle_id = bottle_record.get('id')
            if bottle_id:
                self.created_records['feeding'].append(bottle_id)
                self.log_test("Create Bottle Feeding", True, f"Created bottle feeding with amount: {bottle_record.get('amount')}ml")
            else:
                self.log_test("Create Bottle Feeding", False, "No ID returned for bottle feeding")
        else:
            self.log_test("Create Bottle Feeding", False, f"Failed to create bottle feeding")
        
        # Test 3: Get all feedings
        response = self.make_request('GET', '/feeding')
        if response and response.status_code == 200:
            feedings = response.json()
            if isinstance(feedings, list) and len(feedings) >= 2:
                self.log_test("Get All Feedings", True, f"Retrieved {len(feedings)} feeding records")
            else:
                self.log_test("Get All Feedings", False, f"Expected list with 2+ items, got: {type(feedings)} with {len(feedings) if isinstance(feedings, list) else 0} items")
        else:
            self.log_test("Get All Feedings", False, "Failed to retrieve feedings")
        
        # Test 4: Update feeding duration
        if self.created_records['feeding']:
            update_data = {"duration": 25}
            first_feeding_id = self.created_records['feeding'][0]
            
            response = self.make_request('PUT', f'/feeding/{first_feeding_id}', update_data)
            if response and response.status_code == 200:
                updated_feeding = response.json()
                if updated_feeding.get('duration') == 25:
                    self.log_test("Update Feeding Duration", True, f"Duration updated to {updated_feeding.get('duration')} minutes")
                else:
                    self.log_test("Update Feeding Duration", False, f"Duration not updated correctly: {updated_feeding.get('duration')}")
            else:
                self.log_test("Update Feeding Duration", False, "Failed to update feeding")
        
        # Test 5: Delete feeding
        if len(self.created_records['feeding']) > 1:
            delete_id = self.created_records['feeding'].pop()
            response = self.make_request('DELETE', f'/feeding/{delete_id}')
            if response and response.status_code == 200:
                self.log_test("Delete Feeding", True, "Feeding record deleted successfully")
            else:
                self.log_test("Delete Feeding", False, "Failed to delete feeding")
        
        return True
    
    def test_diaper_api(self):
        """Test complete Diaper API CRUD operations"""
        print("\n=== TESTING DIAPER API ===")
        
        # Test 1: Create wet diaper
        wet_diaper = {
            "type": "wet",
            "notes": "Regular wet diaper change"
        }
        
        response = self.make_request('POST', '/diaper', wet_diaper)
        if response and response.status_code == 200:
            diaper_record = response.json()
            diaper_id = diaper_record.get('id')
            if diaper_id:
                self.created_records['diaper'].append(diaper_id)
                self.log_test("Create Wet Diaper", True, f"Created wet diaper with ID: {diaper_id}")
            else:
                self.log_test("Create Wet Diaper", False, "No ID returned")
                return False
        else:
            self.log_test("Create Wet Diaper", False, "Failed to create wet diaper")
            return False
        
        # Test 2: Create dirty diaper
        dirty_diaper = {
            "type": "dirty",
            "notes": "Messy diaper change"
        }
        
        response = self.make_request('POST', '/diaper', dirty_diaper)
        if response and response.status_code == 200:
            dirty_record = response.json()
            dirty_id = dirty_record.get('id')
            if dirty_id:
                self.created_records['diaper'].append(dirty_id)
                self.log_test("Create Dirty Diaper", True, f"Created dirty diaper")
            else:
                self.log_test("Create Dirty Diaper", False, "No ID returned")
        else:
            self.log_test("Create Dirty Diaper", False, "Failed to create dirty diaper")
        
        # Test 3: Get all diapers
        response = self.make_request('GET', '/diaper')
        if response and response.status_code == 200:
            diapers = response.json()
            if isinstance(diapers, list) and len(diapers) >= 2:
                self.log_test("Get All Diapers", True, f"Retrieved {len(diapers)} diaper records")
            else:
                self.log_test("Get All Diapers", False, f"Expected list with 2+ items, got: {len(diapers) if isinstance(diapers, list) else 0}")
        else:
            self.log_test("Get All Diapers", False, "Failed to retrieve diapers")
        
        # Test 4: Update diaper type to "both"
        if self.created_records['diaper']:
            update_data = {"type": "both", "notes": "Updated to both wet and dirty"}
            first_diaper_id = self.created_records['diaper'][0]
            
            response = self.make_request('PUT', f'/diaper/{first_diaper_id}', update_data)
            if response and response.status_code == 200:
                updated_diaper = response.json()
                if updated_diaper.get('type') == 'both':
                    self.log_test("Update Diaper Type", True, f"Type updated to: {updated_diaper.get('type')}")
                else:
                    self.log_test("Update Diaper Type", False, f"Type not updated correctly: {updated_diaper.get('type')}")
            else:
                self.log_test("Update Diaper Type", False, "Failed to update diaper")
        
        # Test 5: Delete diaper
        if len(self.created_records['diaper']) > 1:
            delete_id = self.created_records['diaper'].pop()
            response = self.make_request('DELETE', f'/diaper/{delete_id}')
            if response and response.status_code == 200:
                self.log_test("Delete Diaper", True, "Diaper record deleted successfully")
            else:
                self.log_test("Delete Diaper", False, "Failed to delete diaper")
        
        return True
    
    def test_sleep_api(self):
        """Test complete Sleep API CRUD operations"""
        print("\n=== TESTING SLEEP API ===")
        
        # Test 1: Start sleep session
        start_time = datetime.now(timezone.utc)
        sleep_data = {
            "start_time": start_time.isoformat(),
            "quality": "good",
            "notes": "Afternoon nap started"
        }
        
        response = self.make_request('POST', '/sleep', sleep_data)
        if response and response.status_code == 200:
            sleep_record = response.json()
            sleep_id = sleep_record.get('id')
            if sleep_id:
                self.created_records['sleep'].append(sleep_id)
                self.log_test("Start Sleep Session", True, f"Started sleep session with ID: {sleep_id}")
            else:
                self.log_test("Start Sleep Session", False, "No ID returned")
                return False
        else:
            self.log_test("Start Sleep Session", False, "Failed to start sleep session")
            return False
        
        # Test 2: End sleep session (update with end_time)
        if self.created_records['sleep']:
            end_time = start_time + timedelta(hours=2)  # 2 hour nap
            update_data = {
                "end_time": end_time.isoformat(),
                "quality": "excellent"
            }
            
            sleep_id = self.created_records['sleep'][0]
            response = self.make_request('PUT', f'/sleep/{sleep_id}', update_data)
            if response and response.status_code == 200:
                updated_sleep = response.json()
                duration = updated_sleep.get('duration')
                if duration and duration > 100:  # Should be around 120 minutes
                    self.log_test("End Sleep Session", True, f"Sleep ended, duration calculated: {duration} minutes")
                else:
                    self.log_test("End Sleep Session", False, f"Duration not calculated correctly: {duration}")
            else:
                self.log_test("End Sleep Session", False, "Failed to end sleep session")
        
        # Test 3: Get all sleep records
        response = self.make_request('GET', '/sleep')
        if response and response.status_code == 200:
            sleep_records = response.json()
            if isinstance(sleep_records, list) and len(sleep_records) >= 1:
                self.log_test("Get Sleep Records", True, f"Retrieved {len(sleep_records)} sleep records")
            else:
                self.log_test("Get Sleep Records", False, f"Expected list with 1+ items, got: {len(sleep_records) if isinstance(sleep_records, list) else 0}")
        else:
            self.log_test("Get Sleep Records", False, "Failed to retrieve sleep records")
        
        # Test 4: Delete sleep record
        if self.created_records['sleep']:
            delete_id = self.created_records['sleep'].pop()
            response = self.make_request('DELETE', f'/sleep/{delete_id}')
            if response and response.status_code == 200:
                self.log_test("Delete Sleep Record", True, "Sleep record deleted successfully")
            else:
                self.log_test("Delete Sleep Record", False, "Failed to delete sleep record")
        
        return True
    
    def test_health_api(self):
        """Test complete Health API CRUD operations"""
        print("\n=== TESTING HEALTH API ===")
        
        # Test 1: Create vaccine record
        vaccine_date = datetime.now(timezone.utc) + timedelta(days=7)
        vaccine_data = {
            "type": "vaccine",
            "title": "MMR Vaccine",
            "scheduled_date": vaccine_date.isoformat(),
            "notes": "First MMR vaccination"
        }
        
        response = self.make_request('POST', '/health', vaccine_data)
        if response and response.status_code == 200:
            vaccine_record = response.json()
            vaccine_id = vaccine_record.get('id')
            if vaccine_id:
                self.created_records['health'].append(vaccine_id)
                self.log_test("Create Vaccine Record", True, f"Created vaccine record: {vaccine_record.get('title')}")
            else:
                self.log_test("Create Vaccine Record", False, "No ID returned")
                return False
        else:
            self.log_test("Create Vaccine Record", False, "Failed to create vaccine record")
            return False
        
        # Test 2: Create medication record
        med_date = datetime.now(timezone.utc) + timedelta(hours=8)
        medication_data = {
            "type": "medication",
            "title": "Infant Tylenol",
            "scheduled_date": med_date.isoformat(),
            "dosage": "2.5ml",
            "notes": "For fever reduction"
        }
        
        response = self.make_request('POST', '/health', medication_data)
        if response and response.status_code == 200:
            med_record = response.json()
            med_id = med_record.get('id')
            if med_id:
                self.created_records['health'].append(med_id)
                self.log_test("Create Medication Record", True, f"Created medication: {med_record.get('title')} - {med_record.get('dosage')}")
            else:
                self.log_test("Create Medication Record", False, "No ID returned")
        else:
            self.log_test("Create Medication Record", False, "Failed to create medication record")
        
        # Test 3: Get all health records
        response = self.make_request('GET', '/health')
        if response and response.status_code == 200:
            health_records = response.json()
            if isinstance(health_records, list) and len(health_records) >= 2:
                self.log_test("Get Health Records", True, f"Retrieved {len(health_records)} health records")
            else:
                self.log_test("Get Health Records", False, f"Expected list with 2+ items, got: {len(health_records) if isinstance(health_records, list) else 0}")
        else:
            self.log_test("Get Health Records", False, "Failed to retrieve health records")
        
        # Test 4: Mark health record as completed
        if self.created_records['health']:
            health_id = self.created_records['health'][0]
            response = self.make_request('PUT', f'/health/{health_id}/complete')
            if response and response.status_code == 200:
                completed_record = response.json()
                if completed_record.get('is_completed') == True:
                    self.log_test("Mark Health Completed", True, f"Health record marked as completed")
                else:
                    self.log_test("Mark Health Completed", False, f"Record not marked as completed: {completed_record.get('is_completed')}")
            else:
                self.log_test("Mark Health Completed", False, "Failed to mark health record as completed")
        
        # Test 5: Delete health record
        if len(self.created_records['health']) > 1:
            delete_id = self.created_records['health'].pop()
            response = self.make_request('DELETE', f'/health/{delete_id}')
            if response and response.status_code == 200:
                self.log_test("Delete Health Record", True, "Health record deleted successfully")
            else:
                self.log_test("Delete Health Record", False, "Failed to delete health record")
        
        return True
    
    def test_analytics_api(self):
        """Test Analytics API for daily summaries"""
        print("\n=== TESTING ANALYTICS API ===")
        
        # Test: Get today's analytics
        response = self.make_request('GET', '/analytics/daily')
        if response and response.status_code == 200:
            analytics = response.json()
            required_fields = ['date', 'feedings', 'diapers', 'total_sleep_minutes', 'sleep_sessions']
            
            missing_fields = [field for field in required_fields if field not in analytics]
            if not missing_fields:
                self.log_test("Get Daily Analytics", True, 
                    f"Analytics: {analytics['feedings']} feedings, {analytics['diapers']} diapers, {analytics['total_sleep_minutes']} min sleep")
            else:
                self.log_test("Get Daily Analytics", False, f"Missing fields: {missing_fields}")
        else:
            self.log_test("Get Daily Analytics", False, "Failed to get daily analytics")
        
        return True
    
    def test_edge_cases(self):
        """Test edge cases and error handling"""
        print("\n=== TESTING EDGE CASES ===")
        
        # Test 1: Invalid ObjectId
        response = self.make_request('GET', '/feeding/invalid_id')
        if response and response.status_code == 422:  # FastAPI validation error
            self.log_test("Invalid ObjectId Handling", True, "Properly handled invalid ObjectId")
        else:
            self.log_test("Invalid ObjectId Handling", False, f"Unexpected response for invalid ID: {response.status_code if response else 'No response'}")
        
        # Test 2: Missing required fields
        invalid_feeding = {"duration": 10}  # Missing required 'type' field
        response = self.make_request('POST', '/feeding', invalid_feeding)
        if response and response.status_code == 422:
            self.log_test("Missing Required Fields", True, "Properly validated required fields")
        else:
            self.log_test("Missing Required Fields", False, f"Should reject missing required fields: {response.status_code if response else 'No response'}")
        
        # Test 3: Invalid enum values
        invalid_diaper = {"type": "invalid_type"}
        response = self.make_request('POST', '/diaper', invalid_diaper)
        if response and response.status_code == 422:
            self.log_test("Invalid Enum Values", True, "Properly validated enum values")
        else:
            self.log_test("Invalid Enum Values", False, f"Should reject invalid enum values: {response.status_code if response else 'No response'}")
        
        return True
    
    def cleanup_test_data(self):
        """Clean up test data"""
        print("\n=== CLEANING UP TEST DATA ===")
        
        cleanup_count = 0
        for record_type, ids in self.created_records.items():
            for record_id in ids:
                response = self.make_request('DELETE', f'/{record_type}/{record_id}')
                if response and response.status_code == 200:
                    cleanup_count += 1
        
        if cleanup_count > 0:
            print(f"✅ Cleaned up {cleanup_count} test records")
        else:
            print("ℹ️  No test records to clean up")
    
    def run_all_tests(self):
        """Run complete test suite"""
        print("🚀 Starting BabyTrack Backend API Test Suite")
        print(f"📡 Testing API at: {self.base_url}")
        print("=" * 60)
        
        # Run all tests
        tests_passed = 0
        total_tests = 6
        
        if self.test_health_check():
            tests_passed += 1
        
        if self.test_feeding_api():
            tests_passed += 1
        
        if self.test_diaper_api():
            tests_passed += 1
        
        if self.test_sleep_api():
            tests_passed += 1
        
        if self.test_health_api():
            tests_passed += 1
        
        if self.test_analytics_api():
            tests_passed += 1
        
        # Run edge case tests
        self.test_edge_cases()
        
        # Clean up test data
        self.cleanup_test_data()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed_tests = [result for result in self.test_results if result['success']]
        failed_tests = [result for result in self.test_results if not result['success']]
        
        print(f"✅ Passed: {len(passed_tests)}")
        print(f"❌ Failed: {len(failed_tests)}")
        print(f"📈 Success Rate: {len(passed_tests)}/{len(self.test_results)} ({len(passed_tests)/len(self.test_results)*100:.1f}%)")
        
        if failed_tests:
            print("\n🔍 FAILED TESTS:")
            for test in failed_tests:
                print(f"  ❌ {test['test']}: {test['message']}")
        
        return len(failed_tests) == 0

if __name__ == "__main__":
    tester = BabyTrackAPITester()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All tests passed! BabyTrack API is working correctly.")
        sys.exit(0)
    else:
        print("\n⚠️  Some tests failed. Please check the API implementation.")
        sys.exit(1)