import asyncio
import aiohttp
import logging
from typing import List, Dict, Optional, Any
from datetime import datetime, timedelta
import json
import os
from urllib.parse import urlencode

logger = logging.getLogger(__name__)


class NASAAPIService:
    """Service for interacting with various NASA APIs."""
    
    def __init__(self):
        self.api_key = os.getenv('NASA_API_KEY', 'DEMO_KEY')
        self.base_urls = {
            'mars_photos': 'https://api.nasa.gov/mars-photos/api/v1',
            'apod': 'https://api.nasa.gov/planetary/apod',
            'earth': 'https://api.nasa.gov/planetary/earth',
            'epic': 'https://api.nasa.gov/EPIC/api',
            'imagery': 'https://images-api.nasa.gov',
            'techport': 'https://api.nasa.gov/techport/api',
            'asteroids': 'https://api.nasa.gov/neo/rest/v1'
        }
        self.session = None
    
    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def _make_request(self, url: str, params: Dict = None) -> Dict[str, Any]:
        """Make HTTP request to NASA API with error handling and rate limiting."""
        if not self.session:
            self.session = aiohttp.ClientSession()
        
        if params is None:
            params = {}
        
        # Add API key to all requests
        params['api_key'] = self.api_key
        
        try:
            async with self.session.get(url, params=params) as response:
                if response.status == 200:
                    return await response.json()
                elif response.status == 429:
                    # Rate limited - wait and retry
                    await asyncio.sleep(1)
                    return await self._make_request(url, params)
                else:
                    logger.error(f"NASA API request failed: {response.status} - {await response.text()}")
                    return {}
        
        except Exception as e:
            logger.error(f"Error making NASA API request: {str(e)}")
            return {}
    
    async def get_mars_rover_photos(self, rover: str = 'curiosity', sol: int = None, 
                                  earth_date: str = None, camera: str = None, 
                                  page: int = 1, per_page: int = 25) -> Dict[str, Any]:
        """Get Mars rover photos from NASA API."""
        url = f"{self.base_urls['mars_photos']}/rovers/{rover}/photos"
        
        params = {
            'page': page,
            'per_page': per_page
        }
        
        if sol is not None:
            params['sol'] = sol
        elif earth_date:
            params['earth_date'] = earth_date
        else:
            # Default to latest sol
            params['sol'] = 1000
        
        if camera:
            params['camera'] = camera
        
        return await self._make_request(url, params)
    
    async def get_rover_manifest(self, rover: str) -> Dict[str, Any]:
        """Get rover mission manifest with available sols and photos."""
        url = f"{self.base_urls['mars_photos']}/rovers/{rover}"
        return await self._make_request(url)
    
    async def search_nasa_images(self, query: str, media_type: str = 'image',
                                year_start: int = None, year_end: int = None,
                                page: int = 1, page_size: int = 100) -> Dict[str, Any]:
        """Search NASA's image and video library."""
        url = f"{self.base_urls['imagery']}/search"
        
        params = {
            'q': query,
            'media_type': media_type,
            'page': page,
            'page_size': page_size
        }
        
        if year_start:
            params['year_start'] = year_start
        if year_end:
            params['year_end'] = year_end
        
        return await self._make_request(url, params)
    
    async def get_image_metadata(self, nasa_id: str) -> Dict[str, Any]:
        """Get detailed metadata for a specific NASA image."""
        url = f"{self.base_urls['imagery']}/metadata/{nasa_id}"
        return await self._make_request(url)
    
    async def get_image_manifest(self, nasa_id: str) -> Dict[str, Any]:
        """Get available formats and sizes for a NASA image."""
        url = f"{self.base_urls['imagery']}/asset/{nasa_id}"
        return await self._make_request(url)
    
    async def get_earth_imagery(self, lat: float, lon: float, date: str = None,
                               dim: float = 0.10, api: str = 'landsat') -> Dict[str, Any]:
        """Get Earth observation imagery for a specific location."""
        url = f"{self.base_urls['earth']}/imagery"
        
        params = {
            'lat': lat,
            'lon': lon,
            'dim': dim,
            'api': api
        }
        
        if date:
            params['date'] = date
        
        return await self._make_request(url, params)
    
    async def get_earth_assets(self, lat: float, lon: float, date: str = None,
                              dim: float = 0.10) -> Dict[str, Any]:
        """Get available Earth imagery assets for a location."""
        url = f"{self.base_urls['earth']}/assets"
        
        params = {
            'lat': lat,
            'lon': lon,
            'dim': dim
        }
        
        if date:
            params['date'] = date
        
        return await self._make_request(url, params)
    
    async def get_epic_images(self, date: str = None, 
                             available_dates: bool = False) -> Dict[str, Any]:
        """Get EPIC (Earth Polychromatic Imaging Camera) images."""
        if available_dates:
            url = f"{self.base_urls['epic']}/natural/all"
        else:
            if not date:
                date = datetime.now().strftime('%Y-%m-%d')
            url = f"{self.base_urls['epic']}/natural/date/{date}"
        
        return await self._make_request(url)
    
    async def get_apod(self, date: str = None, start_date: str = None,
                      end_date: str = None, count: int = None,
                      thumbs: bool = False) -> Dict[str, Any]:
        """Get Astronomy Picture of the Day."""
        url = self.base_urls['apod']
        
        params = {
            'thumbs': thumbs
        }
        
        if date:
            params['date'] = date
        elif start_date and end_date:
            params['start_date'] = start_date
            params['end_date'] = end_date
        elif count:
            params['count'] = count
        
        return await self._make_request(url, params)
    
    async def get_near_earth_objects(self, start_date: str = None,
                                   end_date: str = None) -> Dict[str, Any]:
        """Get Near Earth Objects (asteroids) data."""
        url = f"{self.base_urls['asteroids']}/feed"
        
        if not start_date:
            start_date = datetime.now().strftime('%Y-%m-%d')
        if not end_date:
            end_date = (datetime.now() + timedelta(days=7)).strftime('%Y-%m-%d')
        
        params = {
            'start_date': start_date,
            'end_date': end_date
        }
        
        return await self._make_request(url, params)
    
    async def get_missions_data(self) -> List[Dict[str, Any]]:
        """Get comprehensive mission data from multiple NASA sources."""
        missions = []
        
        try:
            # Get Mars rover missions
            rovers = ['curiosity', 'opportunity', 'spirit', 'perseverance', 'ingenuity']
            
            for rover in rovers:
                manifest = await self.get_rover_manifest(rover)
                if manifest and 'rover' in manifest:
                    rover_data = manifest['rover']
                    missions.append({
                        'id': f"mars_rover_{rover}",
                        'name': rover_data.get('name', rover).title(),
                        'type': 'mars_rover',
                        'agency': 'NASA',
                        'status': rover_data.get('status', 'unknown'),
                        'launch_date': rover_data.get('launch_date'),
                        'landing_date': rover_data.get('landing_date'),
                        'max_sol': rover_data.get('max_sol'),
                        'max_date': rover_data.get('max_date'),
                        'total_photos': rover_data.get('total_photos', 0),
                        'cameras': [
                            {
                                'name': cam.get('name'),
                                'full_name': cam.get('full_name')
                            }
                            for cam in rover_data.get('cameras', [])
                        ]
                    })
            
            # Add static missions for other NASA programs
            static_missions = [
                {
                    'id': 'hubble_space_telescope',
                    'name': 'Hubble Space Telescope',
                    'type': 'space_telescope',
                    'agency': 'NASA/ESA',
                    'status': 'active',
                    'launch_date': '1990-04-24',
                    'description': 'Space telescope providing deep space observations'
                },
                {
                    'id': 'landsat_program',
                    'name': 'Landsat Program',
                    'type': 'earth_observation',
                    'agency': 'NASA/USGS',
                    'status': 'active',
                    'launch_date': '1972-07-23',
                    'description': 'Earth observation satellite program'
                },
                {
                    'id': 'lunar_reconnaissance_orbiter',
                    'name': 'Lunar Reconnaissance Orbiter',
                    'type': 'lunar_orbiter',
                    'agency': 'NASA',
                    'status': 'active',
                    'launch_date': '2009-06-18',
                    'description': 'Lunar mapping and reconnaissance mission'
                }
            ]
            
            missions.extend(static_missions)
            
        except Exception as e:
            logger.error(f"Error fetching missions data: {str(e)}")
        
        return missions
    
    async def get_latest_images(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Get latest images from various NASA missions."""
        images = []
        
        try:
            # Get latest Mars rover photos
            rovers = ['perseverance', 'curiosity']
            
            for rover in rovers:
                photos = await self.get_mars_rover_photos(rover, per_page=10)
                if photos and 'photos' in photos:
                    for photo in photos['photos']:
                        images.append({
                            'id': f"mars_{photo['id']}",
                            'nasa_id': str(photo['id']),
                            'title': f"{rover.title()} - {photo['camera']['full_name']} - Sol {photo['sol']}",
                            'description': f"Mars rover {rover} image captured on Sol {photo['sol']}",
                            'mission': rover,
                            'camera': photo['camera']['name'],
                            'sol_number': photo['sol'],
                            'earth_date': photo['earth_date'],
                            'original_url': photo['img_src'],
                            'thumbnail_url': photo['img_src'],  # NASA doesn't provide separate thumbnails
                            'width': None,  # Not provided by Mars Photos API
                            'height': None,
                            'capture_date': photo['earth_date'],
                            'mission_type': 'mars_rover',
                            'agency': 'NASA'
                        })
            
            # Get APOD for recent days
            try:
                apod_data = await self.get_apod(count=5)
                if isinstance(apod_data, list):
                    for apod in apod_data:
                        if apod.get('media_type') == 'image':
                            images.append({
                                'id': f"apod_{apod['date']}",
                                'nasa_id': f"apod_{apod['date']}",
                                'title': apod.get('title', 'Astronomy Picture of the Day'),
                                'description': apod.get('explanation', ''),
                                'mission': 'APOD',
                                'original_url': apod.get('hdurl') or apod.get('url'),
                                'thumbnail_url': apod.get('url'),
                                'capture_date': apod.get('date'),
                                'mission_type': 'astronomy',
                                'agency': 'NASA'
                            })
            except Exception as e:
                logger.error(f"Error fetching APOD: {str(e)}")
            
            # Sort by date (most recent first)
            images.sort(key=lambda x: x.get('capture_date', ''), reverse=True)
            
            return images[:limit]
            
        except Exception as e:
            logger.error(f"Error fetching latest images: {str(e)}")
            return []
    
    async def search_images_by_keywords(self, keywords: List[str], 
                                      mission: str = None,
                                      limit: int = 100) -> List[Dict[str, Any]]:
        """Search for images using keywords and optional mission filter."""
        images = []
        
        try:
            # Search NASA Image Library
            query = ' '.join(keywords)
            search_results = await self.search_nasa_images(query, page_size=limit)
            
            if search_results and 'collection' in search_results:
                items = search_results['collection'].get('items', [])
                
                for item in items:
                    data = item.get('data', [{}])[0]
                    links = item.get('links', [])
                    
                    # Find image link
                    image_url = None
                    for link in links:
                        if link.get('render') == 'image':
                            image_url = link.get('href')
                            break
                    
                    if image_url and data:
                        images.append({
                            'id': f"nasa_{data.get('nasa_id')}",
                            'nasa_id': data.get('nasa_id'),
                            'title': data.get('title', ''),
                            'description': data.get('description', ''),
                            'mission': data.get('secondary_creator', 'NASA'),
                            'original_url': image_url,
                            'thumbnail_url': image_url,
                            'capture_date': data.get('date_created'),
                            'keywords': data.get('keywords', []),
                            'mission_type': 'general',
                            'agency': 'NASA'
                        })
            
            return images
            
        except Exception as e:
            logger.error(f"Error searching images: {str(e)}")
            return []


# Usage example
async def main():
    async with NASAAPIService() as nasa_service:
        # Get missions
        missions = await nasa_service.get_missions_data()
        print(f"Found {len(missions)} missions")
        
        # Get latest images
        images = await nasa_service.get_latest_images(10)
        print(f"Found {len(images)} latest images")
        
        # Search for Mars images
        mars_images = await nasa_service.search_images_by_keywords(['mars', 'surface'])
        print(f"Found {len(mars_images)} Mars images")


if __name__ == "__main__":
    asyncio.run(main())