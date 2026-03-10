import json
from datetime import datetime, timedelta
import random
from sqlalchemy.orm import Session
from passlib.context import CryptContext
import sys
import os
from sqlalchemy.exc import IntegrityError

# Add the parent directory to path so we can import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import from the tevaguard package
from db.database import engine, Base, SessionLocal
from models.user.user import User, UserPreference
from models.alert.alert import Alert
from models.ecosystem.protected_area import ProtectedArea
from models.report.report import Report

# Create password hash
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
def get_password_hash(password):
    return pwd_context.hash(password)

def seed_database():
    # Create a new database session
    db = SessionLocal()
    
    try:
        # Check if data already exists
        existing_users = db.query(User).count()
        existing_areas = db.query(ProtectedArea).count()
        
        if existing_users > 0 and existing_areas > 0:
            print(f"Database already contains {existing_users} users and {existing_areas} protected areas.")
            print("Do you want to reset and re-seed the database? (y/n)")
            response = input().strip().lower()
            
            if response != 'y':
                print("Seeding canceled.")
                return
            
            # Delete existing data
            print("Deleting existing data...")
            db.query(Report).delete()
            db.query(Alert).delete()
            db.query(UserPreference).delete()
            db.query(User).delete()
            db.query(ProtectedArea).delete()
            db.commit()
        
        # Create sample users
        admin_user = User(
            username="admin",
            email="admin@tevaguard.org",
            hashed_password=get_password_hash("admin123"),
            full_name="Admin User",
            is_active=True,
            is_superuser=True
        )
        
        ranger_user = User(
            username="ranger",
            email="ranger@tevaguard.org",
            hashed_password=get_password_hash("ranger123"),
            full_name="Park Ranger",
            is_active=True,
            is_superuser=False
        )
        
        scientist_user = User(
            username="scientist",
            email="scientist@tevaguard.org",
            hashed_password=get_password_hash("scientist123"),
            full_name="Environmental Scientist",
            is_active=True,
            is_superuser=False
        )
        
        community_user = User(
            username="community",
            email="community@tevaguard.org",
            hashed_password=get_password_hash("community123"),
            full_name="Community Monitor",
            is_active=True,
            is_superuser=False
        )
        
        volunteer_user = User(
            username="volunteer",
            email="volunteer@tevaguard.org",
            hashed_password=get_password_hash("volunteer123"),
            full_name="Environmental Volunteer",
            is_active=True,
            is_superuser=False
        )
        
        db.add_all([admin_user, ranger_user, scientist_user, community_user, volunteer_user])
        db.commit()
        
        # Create user preferences
        admin_prefs = UserPreference(
            user_id=admin_user.id,
            notification_email=True,
            notification_sms=True,
            phone_number="+12345678901",
            alert_types="fire,deforestation,pollution,poaching",
            regions_of_interest="All"
        )
        
        ranger_prefs = UserPreference(
            user_id=ranger_user.id,
            notification_email=True,
            notification_sms=True,
            phone_number="+12345678902",
            alert_types="fire,poaching",
            regions_of_interest="Virunga National Park,Serengeti National Park"
        )
        
        scientist_prefs = UserPreference(
            user_id=scientist_user.id,
            notification_email=True,
            notification_sms=False,
            alert_types="deforestation,pollution",
            regions_of_interest="Amazon Rainforest,Eastern River Basin,Western Forest Border"
        )
        
        community_prefs = UserPreference(
            user_id=community_user.id,
            notification_email=True,
            notification_sms=True,
            phone_number="+12345678903",
            alert_types="fire,pollution",
            regions_of_interest="Mekong Delta"
        )
        
        volunteer_prefs = UserPreference(
            user_id=volunteer_user.id,
            notification_email=True,
            notification_sms=False,
            alert_types="deforestation,poaching",
            regions_of_interest="Coral Triangle"
        )
        
        db.add_all([admin_prefs, ranger_prefs, scientist_prefs, community_prefs, volunteer_prefs])
        db.commit()
        
        # Create protected areas
        protected_areas = [
            ProtectedArea(
                name="Virunga National Park",
                description="Africa's oldest national park and a UNESCO World Heritage Site",
                established_year=1925,
                area_size=7800.0,
                area_unit="km²",
                biodiversity_level="High",
                status="Endangered",
                ecosystem_types="forest,wetland,grassland,savanna",
                boundaries=json.dumps({
                    "type": "Polygon",
                    "coordinates": [[
                        [29.1386, -1.5734],
                        [29.3386, -1.5734],
                        [29.3386, -1.7734],
                        [29.1386, -1.7734],
                        [29.1386, -1.5734]
                    ]]
                })
            ),
            ProtectedArea(
                name="Serengeti National Park",
                description="Famous for its annual migration of wildebeest and zebra",
                established_year=1951,
                area_size=14763.0,
                area_unit="km²",
                biodiversity_level="High",
                status="Stable",
                ecosystem_types="savanna,grassland",
                boundaries=json.dumps({
                    "type": "Polygon",
                    "coordinates": [[
                        [34.8232, -2.3276],
                        [35.1232, -2.3276],
                        [35.1232, -2.6276],
                        [34.8232, -2.6276],
                        [34.8232, -2.3276]
                    ]]
                })
            ),
            ProtectedArea(
                name="Amazon Rainforest Reserve",
                description="Protected section of the world's largest tropical rainforest",
                established_year=1985,
                area_size=10000.0,
                area_unit="km²",
                biodiversity_level="Very High",
                status="Endangered",
                ecosystem_types="forest,wetland,river",
                boundaries=json.dumps({
                    "type": "Polygon",
                    "coordinates": [[
                        [-65.4123, -5.8765],
                        [-65.1123, -5.8765],
                        [-65.1123, -6.1765],
                        [-65.4123, -6.1765],
                        [-65.4123, -5.8765]
                    ]]
                })
            ),
            ProtectedArea(
                name="Mekong Delta Wetlands",
                description="Critical wetland ecosystem supporting diverse aquatic life",
                established_year=1998,
                area_size=5000.0,
                area_unit="km²",
                biodiversity_level="High",
                status="Vulnerable",
                ecosystem_types="wetland,river,mangrove",
                boundaries=json.dumps({
                    "type": "Polygon",
                    "coordinates": [[
                        [105.7531, 9.8124],
                        [106.0531, 9.8124],
                        [106.0531, 9.5124],
                        [105.7531, 9.5124],
                        [105.7531, 9.8124]
                    ]]
                })
            ),
            ProtectedArea(
                name="Coral Triangle Marine Reserve",
                description="Marine protected area with the highest coral diversity in the world",
                established_year=2007,
                area_size=12000.0,
                area_unit="km²",
                biodiversity_level="Extremely High",
                status="Vulnerable",
                ecosystem_types="marine,coral reef,seagrass",
                boundaries=json.dumps({
                    "type": "Polygon",
                    "coordinates": [[
                        [124.8743, 6.9812],
                        [125.1743, 6.9812],
                        [125.1743, 6.6812],
                        [124.8743, 6.6812],
                        [124.8743, 6.9812]
                    ]]
                })
            )
        ]
        
        db.add_all(protected_areas)
        db.commit()
        
        # Define alert types and metadata
        alert_types = ["fire", "deforestation", "pollution", "poaching"]
        severities = ["low", "medium", "high"]
        statuses = ["active", "investigating", "verified", "resolved"]
        sources = ["NASA FIRMS", "Global Forest Watch", "Community Report", "Park Rangers", "Satellite Imagery", "Environmental Sensors", "Drone Surveillance"]
        
        # Define locations for each protected area
        locations = {
            "Virunga National Park": [
                {"name": "Northern Virunga Forest", "lat": -1.6834, "lng": 29.2486},
                {"name": "Western Forest Border", "lat": -1.6634, "lng": 29.2286},
                {"name": "Eastern River Basin", "lat": -1.6934, "lng": 29.2586},
                {"name": "Southern Wildlife Corridor", "lat": -1.6534, "lng": 29.2186},
                {"name": "Buffer Zone Southeast", "lat": -1.7034, "lng": 29.2686}
            ],
            "Serengeti National Park": [
                {"name": "Northern Migration Route", "lat": -2.3576, "lng": 34.9532},
                {"name": "Central Plains", "lat": -2.4276, "lng": 34.9832},
                {"name": "Eastern Water Hole", "lat": -2.3876, "lng": 35.0532},
                {"name": "Southern Boundary", "lat": -2.5676, "lng": 34.9232},
                {"name": "Western Acacia Forest", "lat": -2.4176, "lng": 34.8732}
            ],
            "Amazon Rainforest Reserve": [
                {"name": "Northern River Basin", "lat": -5.9165, "lng": -65.2623},
                {"name": "Central Canopy", "lat": -5.9865, "lng": -65.3123},
                {"name": "Eastern Tributary", "lat": -5.9565, "lng": -65.1923},
                {"name": "Southern Clearing", "lat": -6.0965, "lng": -65.2923},
                {"name": "Western Forest Edge", "lat": -5.9365, "lng": -65.3823}
            ],
            "Mekong Delta Wetlands": [
                {"name": "Northern Mangroves", "lat": 9.7624, "lng": 105.9031},
                {"name": "Central Canal", "lat": 9.6924, "lng": 105.9131},
                {"name": "Eastern Rice Fields", "lat": 9.7324, "lng": 106.0031},
                {"name": "Southern Delta", "lat": 9.5624, "lng": 105.8831},
                {"name": "Western Tributary", "lat": 9.7124, "lng": 105.7931}
            ],
            "Coral Triangle Marine Reserve": [
                {"name": "Northern Reef", "lat": 6.9312, "lng": 125.0243},
                {"name": "Central Coral Garden", "lat": 6.8612, "lng": 125.0343},
                {"name": "Eastern Seagrass Bed", "lat": 6.9012, "lng": 125.1243},
                {"name": "Southern Lagoon", "lat": 6.7312, "lng": 125.0043},
                {"name": "Western Drop-off", "lat": 6.8812, "lng": 124.9143}
            ]
        }
        
        descriptions = {
            "fire": [
                "Active forest fire detected via satellite",
                "Small controlled burn for agricultural purposes",
                "Lightning-caused wildfire spreading rapidly",
                "Campfire left unattended has spread to surrounding vegetation",
                "Suspicious burn pattern suggesting intentional fire setting"
            ],
            "deforestation": [
                "Deforestation activity detected over 5 hectares",
                "Illegal logging detected through drone surveillance",
                "Rapid vegetation loss detected in protected zone",
                "Clear-cutting observed at forest boundary",
                "Road construction cutting through primary forest"
            ],
            "pollution": [
                "Water pollution detected in river system",
                "Chemical contaminants found in water samples",
                "Oil spill affecting river ecosystem",
                "Plastic waste accumulation in coastal area",
                "Agricultural runoff causing algal bloom"
            ],
            "poaching": [
                "Suspected poaching activity in protected area",
                "Evidence of wildlife snares discovered by rangers",
                "Gunshots reported by acoustic monitoring system",
                "Illegal fishing activity detected in marine reserve",
                "Vehicle tracks in restricted hunting zone"
            ]
        }
        
        # Create alerts for each protected area
        alerts = []
        for area_name, area_locations in locations.items():
            # Create 10-15 alerts for each area
            num_alerts = random.randint(10, 15)
            for i in range(num_alerts):
                # Randomize alert data
                alert_type = random.choice(alert_types)
                severity = random.choice(severities)
                status = random.choice(statuses)
                source = random.choice(sources)
                location = random.choice(area_locations)
                description = random.choice(descriptions[alert_type])
                
                # Randomize timestamp within the last 60 days
                days_ago = random.randint(0, 60)
                timestamp = datetime.utcnow() - timedelta(days=days_ago)
                
                # Randomize creator
                creator_id = random.choice([admin_user.id, ranger_user.id, scientist_user.id, community_user.id, volunteer_user.id])
                
                # Only assign some alerts (60% chance)
                assignee_id = None
                if random.random() > 0.4:
                    assignee_id = random.choice([admin_user.id, ranger_user.id, scientist_user.id])
                
                # Add verification details for verified alerts
                verification_details = None
                if status == "verified":
                    verification_details = json.dumps({
                        "verifiedBy": ranger_user.id,
                        "verificationDate": (timestamp + timedelta(hours=random.randint(2, 24))).isoformat(),
                        "notes": "Verified through field investigation and image analysis",
                        "confidence": random.choice(["high", "medium", "low"])
                    })
                
                # Add resolution details for resolved alerts
                resolution_details = None
                if status == "resolved":
                    resolution_details = json.dumps({
                        "resolvedBy": admin_user.id,
                        "resolutionDate": (timestamp + timedelta(days=random.randint(1, 7))).isoformat(),
                        "notes": "Issue addressed by local authorities and conservation team",
                        "followUpRequired": random.choice([True, False])
                    })
                
                # Add images for some alerts (70% chance)
                images = None
                if random.random() > 0.3:
                    num_images = random.randint(1, 3)
                    image_urls = [
                        f"https://tevaguard.org/static/images/{alert_type}_{random.randint(1, 5)}.jpg"
                        for _ in range(num_images)
                    ]
                    images = json.dumps(image_urls)
                
                # Create alert
                alert = Alert(
                    type=alert_type,
                    severity=severity,
                    description=description,
                    timestamp=timestamp,
                    location_name=f"{location['name']} ({area_name})",
                    latitude=location["lat"] + random.uniform(-0.02, 0.02),  # Add slight randomness
                    longitude=location["lng"] + random.uniform(-0.02, 0.02),  # Add slight randomness
                    status=status,
                    source=source,
                    affected_area=f"{random.randint(1, 50)}.{random.randint(0, 9)} hectares",
                    created_by_id=creator_id,
                    assigned_to_id=assignee_id,
                    verification_details=verification_details,
                    resolution_details=resolution_details,
                    images=images
                )
                
                alerts.append(alert)
        
        db.add_all(alerts)
        db.commit()
        
        # Create sample reports
        reports = []
        report_types = ["monthly_summary", "area_analysis", "alert_trends", "ecosystem_health"]
        report_statuses = ["processing", "completed", "failed"]
        report_formats = ["pdf", "csv", "json"]
        
        # Create reports for each user
        for user in [admin_user, ranger_user, scientist_user]:
            # Create 3-5 reports for each user
            num_reports = random.randint(3, 5)
            for i in range(num_reports):
                # Randomize report data
                report_type = random.choice(report_types)
                status = random.choice(report_statuses)
                file_format = random.choice(report_formats)
                
                # Randomize dates
                days_ago = random.randint(0, 30)
                created_at = datetime.utcnow() - timedelta(days=days_ago)
                start_date = created_at - timedelta(days=random.randint(30, 90))
                end_date = created_at - timedelta(days=1)
                
                # Get title based on report type
                title_map = {
                    "monthly_summary": "Monthly Summary Report",
                    "area_analysis": "Protected Area Analysis",
                    "alert_trends": "Environmental Alert Trends",
                    "ecosystem_health": "Ecosystem Health Assessment"
                }
                title = title_map.get(report_type, "Custom Report")
                
                # Create parameters JSON
                area = random.choice(protected_areas)
                parameters = {
                    "start_date": start_date.isoformat(),
                    "end_date": end_date.isoformat(),
                    "area_id": area.id,
                    "alert_types": random.sample(["fire", "deforestation", "pollution", "poaching"], k=random.randint(1, 4)),
                    "include_charts": random.choice([True, False])
                }
                
                # Add file path for completed reports
                file_path = None
                if status == "completed":
                    file_path = f"/reports/{report_type}_{created_at.strftime('%Y%m%d%H%M%S')}_{user.id}.{file_format}"
                
                # Create description based on report type
                descriptions = {
                    "monthly_summary": f"Monthly summary of environmental alerts for {start_date.strftime('%B %Y')}",
                    "area_analysis": f"Detailed analysis of {area.name}",
                    "alert_trends": f"Trend analysis of environmental alerts from {start_date.strftime('%B %d, %Y')} to {end_date.strftime('%B %d, %Y')}",
                    "ecosystem_health": f"Health assessment of {area.ecosystem_types.split(',')[0]} ecosystem"
                }
                description = descriptions.get(report_type, "Custom report analysis")
                
                # Create report
                report = Report(
                    report_type=report_type,
                    title=title,
                    description=description,
                    parameters=json.dumps(parameters),
                    start_date=start_date,
                    end_date=end_date,
                    created_by_id=user.id,
                    created_at=created_at,
                    status=status,
                    file_format=file_format,
                    file_path=file_path
                )
                
                reports.append(report)
        
        db.add_all(reports)
        db.commit()
        
        print(f"Database seeded successfully with {len(protected_areas)} protected areas, {len(alerts)} alerts, and {len(reports)} reports!")
        
    except IntegrityError as e:
        print(f"Error seeding database (IntegrityError): {e}")
        db.rollback()
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    # Seed the database
    seed_database() 