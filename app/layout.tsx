import './base.css'
import './club.css'
export const metadata={metadataBase:new URL(process.env.SITE_URL || 'http://localhost:3000'),title:'ChillChaska | More Than a Drink',description:'Explore eight iced matcha and espresso drinks, mix a recipe and hold to pour.',icons:{icon:'/favicon.svg'},openGraph:{images:['/posters/club.jpg']}}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><head><link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" href="/products/classic-matcha.webp" as="image"/></head><body>{children}</body></html>
}
