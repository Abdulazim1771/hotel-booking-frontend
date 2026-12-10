import { Navigate, type RouteObject } from 'react-router'
import { MyBookings } from '../features/account/MyBookings'
import { RequireRole } from '../features/account/RequireRole'
import { SignIn } from '../features/account/SignIn'
import { BookingReview } from '../features/booking/BookingReview'
import { Confirmation } from '../features/booking/Confirmation'
import { RoomDetail } from '../features/rooms/RoomDetail'
import { Arrivals } from '../features/staff/Arrivals'
import { Rates } from '../features/staff/Rates'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { RoomsPage } from '../pages/RoomsPage'
import { RootLayout, StaffLayout } from './layouts'

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/rooms', element: <RoomsPage /> },
      { path: '/rooms/:roomTypeId', element: <RoomDetail /> },
      { path: '/sign-in', element: <SignIn /> },
      { path: '/book/review', element: <RequireRole role="guest"><BookingReview /></RequireRole> },
      { path: '/book/confirmation/:reference', element: <RequireRole role="guest"><Confirmation /></RequireRole> },
      { path: '/my-bookings', element: <RequireRole role="guest"><MyBookings /></RequireRole> },
      {
        path: '/staff',
        element: <StaffLayout />,
        children: [
          { index: true, element: <Navigate to="arrivals" replace /> },
          { path: 'arrivals', element: <Arrivals /> },
          { path: 'rates', element: <Rates /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
