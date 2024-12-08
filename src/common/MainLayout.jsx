import { Button, Layout } from 'antd'
const { Sider } = Layout
import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'
import { PropTypes } from 'prop-types'
import COLOR from './color'
import config from './config'

const MainLayout = ({ children }) => {
  const { profile, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  //store

  const handleClickLogout = () => {
    logout()
  }

  const menuItems = [
    {
      title_Vie: 'Trang chủ',
      title_En: 'Home',
      key: 'home',
      url: '/',
      image: '/menu-home.png'
    },
    {
      title_Vie: 'Báo cáo Quality & Downtime',
      title_En: 'Quality & Downtime Reporting',
      key: 'quality-downtime-reporting',
      url: '/quality-downtime-reporting',
      image: '/quality-downtime-reporting.png'
    },
    {
      title_Vie: 'Báo cáo CAPA',
      title_En: 'CAPA Reporting',
      key: 'capa-reporting',
      url: '/capa-reporting',
      image: '/capa-reporting.png'
    },
    {
      title_Vie: 'Quy trình đóng gaps',
      title_En: 'Gaps Closing process',
      key: 'gaps-closing-process',
      url: '/gaps-closing-process',
      image: '/gaps-closing-process.png'
    }
  ]

  return (
    <Layout>
      <Sider
        theme="light"
        breakpoint="sm"
        collapsedWidth="0"
        onBreakpoint={(broken) => {
          console.log('onBreakpoint', broken)
        }}
        onCollapse={(collapsed) => {
          console.log(collapsed, 'collapsed')
        }}
        width="280px">
        {/* Logo */}
        <div className="logo " onClick={() => navigate('/')}>
          <img className="logo-EHS m-2" src="/logo-EHS.png" alt="" />
        </div>
        {/* Slider */}
        <div className="sidebar">
          <div className="sidebar-menu text-primary">
            {menuItems.map((item) => (
              <div
                style={{ cursor: 'pointer' }}
                onClick={async () => {
                  navigate(item.url)
                  // const isActive =
                  //   location.pathname.indexOf(item.key) > -1 ||
                  //   (location.pathname === '/' && item.key === 'home')

                  // if (!isActive) {
                  //   navigate(item.url)
                  // }
                }}
                key={item.key}
                className={
                  'sidebar-menu-item' +
                  (location.pathname.indexOf(item.key) > -1 ||
                  (location.pathname === '/' && item.key === 'home')
                    ? ' active'
                    : '')
                }>
                <img src={item.image} alt="" />
                <div className="name-menu d-flex flex-column">
                  <span style={{ fontSize: '13px' }}>{item.title_Vie}</span>
                  <span style={{ fontSize: '13px', fontWeight: 'normal' }}>{item.title_En}</span>
                </div>
              </div>
            ))}
          </div>
          <div
            className="sidebar-account"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              background: '#d5f1f7'
            }}>
            <img src="/avatar.png" style={{ width: '60px' }}></img>
            <Link to="/profile">
              <div className="mt-2 fw-bold">{profile.contractor?.ContractorName}</div>
            </Link>

            <div className="mt-1 d-flex justify-content-between">
              <Button
                style={{ backgroundColor: COLOR.orange }}
                size="small"
                icon={<i className="fa-solid fa-key"></i>}
                onClick={() => navigate('/change-password')}
                type="primary">
                Đổi mật khẩu
              </Button>
              <Button
                icon={<i className="fa-solid fa-arrow-right-from-bracket"></i>}
                className="ms-2"
                size="small"
                onClick={handleClickLogout}>
                Đăng xuất
              </Button>
            </div>

            <div
              style={{
                fontSize: '0.7em'
              }}
              className="text-center mt-1">
              Last version: {config.LAST_VERSION}{' '}
              {config.IN_TEST === 'Yes' && <b className="text-danger">TEST</b>}
            </div>
          </div>
        </div>
      </Sider>
      {/* Content */}
      <Layout
        style={{
          minWidth: 360,
          height: '100vh',
          overflow: 'auto',
          minHeight: 360,
          background: 'white'
        }}>
        {children}
      </Layout>
    </Layout>
  )
}

MainLayout.propTypes = {
  children: PropTypes.element
}

export default MainLayout
