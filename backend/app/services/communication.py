import os
from typing import Dict, List
from dotenv import load_dotenv
import logging

logger = logging.getLogger(__name__)
load_dotenv()

class CommunicationService:
    def __init__(self):
        self.twilio_account_sid = os.getenv("TWILIO_ACCOUNT_SID")
        self.twilio_auth_token = os.getenv("TWILIO_AUTH_TOKEN")
        self.twilio_phone_number = os.getenv("TWILIO_PHONE_NUMBER")
        self.msg91_api_key = os.getenv("MSG91_API_KEY")
        
        # Initialize Twilio client if credentials are available
        self.twilio_client = None
        if self.twilio_account_sid and self.twilio_auth_token:
            try:
                from twilio.rest import Client
                self.twilio_client = Client(self.twilio_account_sid, self.twilio_auth_token)
                logger.info("Twilio client initialized successfully")
            except ImportError:
                logger.warning("Twilio package not installed. SMS/IVR features will be limited.")
        
    def send_sms_twilio(self, to_number: str, message: str) -> Dict:
        """Send SMS using Twilio"""
        if not self.twilio_client:
            return {"error": "Twilio client not initialized"}
        
        try:
            message_obj = self.twilio_client.messages.create(
                body=message,
                from_=self.twilio_phone_number,
                to=to_number
            )
            
            logger.info(f"SMS sent successfully via Twilio. SID: {message_obj.sid}")
            return {
                "success": True,
                "message_sid": message_obj.sid,
                "status": message_obj.status,
                "provider": "twilio"
            }
            
        except Exception as e:
            logger.error(f"Error sending SMS via Twilio: {e}")
            return {"error": str(e), "provider": "twilio"}
    
    def send_sms_msg91(self, to_number: str, message: str, template_id: str = None) -> Dict:
        """Send SMS using MSG91"""
        if not self.msg91_api_key:
            return {"error": "MSG91 API key not configured"}
        
        try:
            import requests
            
            url = "https://api.msg91.com/api/v5/flow/"
            headers = {
                "Content-Type": "application/json",
                "Authkey": self.msg91_api_key
            }
            
            payload = {
                "flow_id": template_id or "default_template",
                "sender": "TOMATO",
                "mobiles": to_number,
                "VAR1": message[:50]  # First variable for template
            }
            
            response = requests.post(url, json=payload, headers=headers)
            
            if response.status_code == 200:
                logger.info(f"SMS sent successfully via MSG91")
                return {
                    "success": True,
                    "response": response.json(),
                    "provider": "msg91"
                }
            else:
                logger.error(f"MSG91 API error: {response.status_code} - {response.text}")
                return {"error": f"API error: {response.status_code}", "provider": "msg91"}
                
        except Exception as e:
            logger.error(f"Error sending SMS via MSG91: {e}")
            return {"error": str(e), "provider": "msg91"}
    
    def send_sms(self, to_number: str, message: str, provider: str = "twilio") -> Dict:
        """Send SMS using specified provider"""
        if provider.lower() == "twilio":
            return self.send_sms_twilio(to_number, message)
        elif provider.lower() == "msg91":
            return self.send_sms_msg91(to_number, message)
        else:
            return {"error": f"Unsupported provider: {provider}"}
    
    def make_ivr_call(self, to_number: str, message_url: str, callback_url: str = None) -> Dict:
        """Make IVR call using Twilio"""
        if not self.twilio_client:
            return {"error": "Twilio client not initialized"}
        
        try:
            call_params = {
                "url": message_url,
                "to": to_number,
                "from_": self.twilio_phone_number,
                "method": "GET"
            }
            
            if callback_url:
                call_params["status_callback"] = callback_url
                call_params["status_callback_method"] = "POST"
            
            call = self.twilio_client.calls.create(**call_params)
            
            logger.info(f"IVR call initiated successfully. Call SID: {call.sid}")
            return {
                "success": True,
                "call_sid": call.sid,
                "status": call.status,
                "provider": "twilio"
            }
            
        except Exception as e:
            logger.error(f"Error making IVR call: {e}")
            return {"error": str(e), "provider": "twilio"}
    
    def send_farming_alert(self, phone_number: str, alert_type: str, details: str) -> Dict:
        """Send farming-related alerts via SMS"""
        message = f"🚜 TOMATO FARMING ALERT\n\nType: {alert_type}\nDetails: {details}\n\nReply STOP to unsubscribe"
        
        # Try Twilio first, fallback to MSG91
        result = self.send_sms_twilio(phone_number, message)
        if "error" in result:
            result = self.send_sms_msg91(phone_number, message)
        
        return result
    
    def send_weather_alert(self, phone_number: str, weather_data: Dict) -> Dict:
        """Send weather alerts via SMS"""
        message = (
            f"🌤️ WEATHER ALERT\n\n"
            f"Temperature: {weather_data.get('temperature_high', 'N/A')}°C / "
            f"{weather_data.get('temperature_low', 'N/A')}°C\n"
            f"Humidity: {weather_data.get('humidity', 'N/A')}%\n"
            f"Rainfall: {weather_data.get('rainfall', 'N/A')}mm\n"
            f"Wind: {weather_data.get('wind_speed', 'N/A')} km/h\n\n"
            f"Plan your farming activities accordingly!"
        )
        
        return self.send_sms(phone_number, message)
    
    def send_harvest_reminder(self, phone_number: str, crop_name: str, expected_date: str) -> Dict:
        """Send harvest reminder via SMS"""
        message = (
            f"🌾 HARVEST REMINDER\n\n"
            f"Crop: {crop_name}\n"
            f"Expected Harvest: {expected_date}\n\n"
            f"Prepare for harvesting activities!"
        )
        
        return self.send_sms(phone_number, message)
    
    def get_communication_status(self) -> Dict:
        """Get status of communication services"""
        return {
            "twilio": {
                "configured": bool(self.twilio_client),
                "account_sid": bool(self.twilio_account_sid),
                "auth_token": bool(self.twilio_auth_token),
                "phone_number": bool(self.twilio_phone_number)
            },
            "msg91": {
                "configured": bool(self.msg91_api_key),
                "api_key": bool(self.msg91_api_key)
            }
        }
