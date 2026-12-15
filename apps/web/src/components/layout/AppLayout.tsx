import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import QuestBanner from '../quest/QuestBanner'
import { useNotificationSettingsSync } from '@/hooks/useNotificationSettingsSync'
import NicknamePrompt from '../profile/NicknamePrompt'

const AppLayout = () => {
  // Signed-in layout (inside ProtectedRoute): keeps the server's time zone and language current.
  useNotificationSettingsSync()
  return (
    <div className="min-h-screen flex flex-col bg-bg-light">
      {/* One-time nickname prompt for players without a name of their own */}
      <NicknamePrompt />
      <Header />
      <QuestBanner />
      <main className="flex-1 container mx-auto px-4 py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default AppLayout
