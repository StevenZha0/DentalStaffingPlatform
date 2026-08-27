// This file is modified with cursor.

import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import PublicHeader from './components/PublicHeader'
import PublicFooter from './components/PublicFooter'
import RegularLayout from './components/RegularLayout'
import BusinessLayout from './components/BusinessLayout'
import AdminLayout from './components/AdminLayout'
import Landing from './pages/Landing'
import Register from './pages/Register'
import Login from './pages/Login'
import RegisterUser from './pages/RegisterUser'
import RegisterBusiness from './pages/RegisterBusiness'
import ActivateAccount from './pages/ActivateAccount'
import ActivationSucceed from './pages/ActivationSucceed'
import ActivationFail from './pages/ActivationFail'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import BusinessProfile from './pages/BusinessProfile'
import UserProfile from './pages/UserProfile'
import UserProfileEdit from './pages/UserProfileEdit'
import Qualifications from './pages/Qualifications'
import JobBrowse from './pages/JobBrowse'
import JobDetail from './pages/JobDetail'
import Invitations from './pages/Invitations'
import MyInterests from './pages/MyInterests'
import MyJobs from './pages/MyJobs'
import BizProfile from './pages/BizProfile'
import BizEdit from './pages/BizEdit'
import BizJobs from './pages/BizJobs'
import BizJobCreate from './pages/BizJobCreate'
import BizJobDetail from './pages/BizJobDetail'
import BizCandidates from './pages/BizCandidates'
import BizCandidateDetail from './pages/BizCandidateDetail'
import BizJobInterests from './pages/BizJobInterests'
import Businesses from './pages/Businesses'
import Negotiation from './pages/Negotiation'
import AdminUsers from './pages/AdminUsers'
import AdminUserDetail from './pages/AdminUserDetail'
import AdminBusinesses from './pages/AdminBusinesses'
import AdminBusinessDetail from './pages/AdminBusinessDetail'
import AdminPositionTypes from './pages/AdminPositionTypes'
import AdminPositionTypeDetail from './pages/AdminPositionTypeDetail'
import AdminQualificationRequests from './pages/AdminQualificationRequests'
import AdminQualificationReview from './pages/AdminQualificationReview'
import AdminSystemConfig from './pages/AdminSystemConfig'
import './App.css'

function PublicShell({ page, onNavigate }) {
  return (
    <div className="app-shell">
      <PublicHeader page={page} onNavigate={onNavigate} />
      <Outlet />
      <PublicFooter />
    </div>
  )
}

function AppRoutes() {
  const location = useLocation()
  const navigate = useNavigate()

  const pageMap = {
    '/': 'home',
    '/register': 'register',
    '/login': 'login',
    '/register-user': 'register-user',
    '/register-business': 'register-business',
    '/activate-account': 'activate-account',
    '/activate': 'activate-account',
    '/activation-succeed': 'activate-account',
    '/activation-fail': 'activate-account',
    '/forgot-password': 'login',
  }

  const pathMap = {
    home: '/',
    register: '/register',
    login: '/login',
    'register-user': '/register-user',
    'register-business': '/register-business',
    'activate-account': '/activate',
  }

  const page = pageMap[location.pathname] ?? 'home'
  const onNavigate = (targetPage) => navigate(pathMap[targetPage] ?? '/')

  return (
    <Routes>
      <Route element={<PublicShell page={page} onNavigate={onNavigate} />}>
        <Route path="/" element={<Landing onNavigate={onNavigate} />} />
        <Route path="/register" element={<Register onNavigate={onNavigate} />} />
        <Route path="/login" element={<Login onNavigate={onNavigate} />} />
        <Route
          path="/register-user"
          element={<RegisterUser onNavigate={onNavigate} />}
        />
        <Route
          path="/register-business"
          element={<RegisterBusiness onNavigate={onNavigate} />}
        />
        <Route path="/activate-account" element={<ActivateAccount />} />
        <Route path="/activate" element={<ActivateAccount />} />
        <Route path="/activation-succeed" element={<ActivationSucceed />} />
        <Route path="/activation-fail" element={<ActivationFail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:resetToken" element={<ResetPassword />} />
        <Route path="/auth/resets/:resetToken" element={<ResetPassword />} />
        <Route path="/businesses" element={<Businesses />} />
        <Route path="/businesses/:businessId" element={<BusinessProfile />} />
      </Route>

      <Route path="/user" element={<RegularLayout />}>
        <Route index element={<Navigate to="profile" replace />} />
        <Route path="profile" element={<UserProfile />} />
        <Route path="edit" element={<UserProfileEdit />} />
        <Route path="qualifications" element={<Qualifications />} />
        <Route path="jobs" element={<JobBrowse />} />
        <Route path="jobs/:jobId" element={<JobDetail />} />
        <Route path="invitations" element={<Invitations />} />
        <Route path="interests" element={<MyInterests />} />
        <Route path="my-jobs" element={<MyJobs />} />
        <Route path="negotiation" element={<Negotiation role="regular" />} />
      </Route>
      <Route path="/business" element={<BusinessLayout />}>
        <Route index element={<Navigate to="profile" replace />} />
        <Route path="profile" element={<BizProfile />} />
        <Route path="edit" element={<BizEdit />} />
        <Route path="jobs" element={<BizJobs />} />
        <Route path="jobs/create" element={<BizJobCreate />} />
        <Route path="jobs/:jobId" element={<BizJobDetail />} />
        <Route path="jobs/:jobId/candidates" element={<BizCandidates />} />
        <Route path="jobs/:jobId/candidates/:userId" element={<BizCandidateDetail />} />
        <Route path="jobs/:jobId/interests" element={<BizJobInterests />} />
        <Route path="negotiation" element={<Negotiation role="business" />} />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="users" replace />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="users/:userId" element={<AdminUserDetail />} />
        <Route path="businesses" element={<AdminBusinesses />} />
        <Route path="businesses/:businessId" element={<AdminBusinessDetail />} />
        <Route path="position-types" element={<AdminPositionTypes />} />
        <Route path="position-types/:positionTypeId" element={<AdminPositionTypeDetail />} />
        <Route path="qualifications" element={<AdminQualificationRequests />} />
        <Route path="qualifications/:qualificationId" element={<AdminQualificationReview />} />
        <Route path="system-config" element={<AdminSystemConfig />} />
      </Route>

    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
