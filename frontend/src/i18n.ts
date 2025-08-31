import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
	en: {
		translation: {
			'app.title': 'Tomato Farming AI Platform',
			'app.subtitle': 'AI-powered farming management system',
			'nav.dashboard': 'Dashboard',
			'nav.weather': 'Weather',
			'nav.soil': 'Soil Guidance',
			'nav.pest': 'Pest Prediction',
			'nav.market': 'Market Analysis',
			'nav.crops': 'Crop Management',
			'nav.communication': 'Communication',
			'dashboard.welcome': 'Welcome to Your Farming Dashboard',
			'dashboard.subtitle': 'Monitor your crops, weather, and get AI-powered insights',
			'dashboard.totalCrops': 'Total Crops',
			'dashboard.activeCrops': 'Active Crops',
			'dashboard.harvestedCrops': 'Harvested Crops',
			'dashboard.totalActivities': 'Total Activities',
			'footer.description': 'Empowering farmers with AI-driven insights for better tomato farming decisions.',
			'footer.quickLinks': 'Quick Links',
			'footer.contact': 'Contact & Support',
			'footer.support': 'Get support and guidance',
			'footer.rights': 'All rights reserved.'
		}
	},
	hi: {
		translation: {
			'app.title': 'टमाटर फार्मिंग AI प्लेटफॉर्म',
			'app.subtitle': 'AI-संचालित खेती प्रबंधन प्रणाली',
			'nav.dashboard': 'डैशबोर्ड',
			'nav.weather': 'मौसम',
			'nav.soil': 'मिट्टी मार्गदर्शन',
			'nav.pest': 'कीट भविष्यवाणी',
			'nav.market': 'बाजार विश्लेषण',
			'nav.crops': 'फसल प्रबंधन',
			'nav.communication': 'संचार',
			'dashboard.welcome': 'आपके फार्मिंग डैशबोर्ड में स्वागत है',
			'dashboard.subtitle': 'अपनी फसलों, मौसम की निगरानी करें और AI-संचालित अंतर्दृष्टि प्राप्त करें',
			'dashboard.totalCrops': 'कुल फसलें',
			'dashboard.activeCrops': 'सक्रिय फसलें',
			'dashboard.harvestedCrops': 'काटी गई फसलें',
			'dashboard.totalActivities': 'कुल गतिविधियां',
			'footer.description': 'बेहतर टमाटर खेती निर्णयों के लिए किसानों को AI-संचालित अंतर्दृष्टि के साथ सशक्त बनाना।',
			'footer.quickLinks': 'त्वरित लिंक',
			'footer.contact': 'संपर्क और समर्थन',
			'footer.support': 'समर्थन और मार्गदर्शन प्राप्त करें',
			'footer.rights': 'सर्वाधिकार सुरक्षित।'
		}
	},
	te: {
		translation: {
			'app.title': 'టమోటా ఫార్మింగ్ AI ప్లాట్‌ఫార్మ్',
			'app.subtitle': 'AI-నడిచే వ్యవసాయ నిర్వహణ వ్యవస్థ',
			'nav.dashboard': 'డాష్‌బోర్డ్',
			'nav.weather': 'వాతావరణం',
			'nav.soil': 'నేల మార్గదర్శకత్వం',
			'nav.pest': 'కీటక ఊహ',
			'nav.market': 'మార్కెట్ విశ్లేషణ',
			'nav.crops': 'పంట నిర్వహణ',
			'nav.communication': 'కమ్యూనికేషన్',
			'dashboard.welcome': 'మీ వ్యవసాయ డాష్‌బోర్డ్‌కి స్వాగతం',
			'dashboard.subtitle': 'మీ పంటలు, వాతావరణాన్ని పర్యవేక్షించండి మరియు AI-నడిచే అంతర్దృష్టులను పొందండి',
			'dashboard.totalCrops': 'మొత్తం పంటలు',
			'dashboard.activeCrops': 'క్రియాశీల పంటలు',
			'dashboard.harvestedCrops': 'కోసిన పంటలు',
			'dashboard.totalActivities': 'మొత్తం కార్యకలాపాలు',
			'footer.description': 'మెరుగైన టమోటా వ్యవసాయ నిర్ణయాల కోసం రైతులకు AI-నడిచే అంతర్దృష్టులతో శక్తినివ్వడం.',
			'footer.quickLinks': 'వేగవంతమైన లింక్‌లు',
			'footer.contact': 'సంప్రదింపు మరియు మద్దతు',
			'footer.support': 'మద్దతు మరియు మార్గదర్శకత్వాన్ని పొందండి',
			'footer.rights': 'అన్ని హక్కులు రక్షించబడ్డాయి.'
		}
	}
}

i18n.use(initReactI18next).init({
	resources,
	lng: 'en',
	fallbackLng: 'en',
	interpolation: { escapeValue: false },
})

export default i18n


