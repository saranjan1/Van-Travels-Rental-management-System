import {BrowserRouter as Router,Switch,Route} from "react-router-dom";
import React, { useState, useEffect } from "react";
import {connect} from 'react-redux';

import AddpackageAdmin from './Components/Admin/AddpackageAdmin';
import Homepage from './Components/Homepage';
import HomepageAdmin from './Components/Admin/HomepageAdmin';
import UpdatepackageAdmin from './Components/Admin/UpdatepackageAdmin';
import LoginPage from './Components/Login_signup/Loginpage';
import Signuppage from './Components/Login_signup/Signuppage';
import UserHomePage from './Components/UserPages/ErrorPage';
import LocalTourPage from './Components/UserPages/LocalTourPage';
import TourPackage from './Components/UserPages/TourPackage';
import ConfirmBooking from './Components/UserPages/ConfirmBooking';
import Thanks from './Components/UserPages/Thanks';
import TourConfirmBooking from './Components/UserPages/tourconfirmbooking';
import BookingList from './Components/UserPages/BookingList';
import AllsignedUsers from './Components/Admin/AllsignedUsers';
import Header from './Components/HeaderComponent/Header';
import AuthService from './Components/services/auth'
import AdminHeader from "./Components/HeaderComponent/AdminHeader";
import Tourbookinglist from "./Components/UserPages/Tourbookinglist";
import AllLocalBooked from "./Components/Admin/AllLocalBooked";
import AllTourBooked from "./Components/Admin/AllTourBooked";
import TourBeforeConfirm from "./Components/UserPages/TourBeforeConfirm";
import CarDetails from "./Components/UserPages/CarDetails";
import CarDetailsAdmin from "./Components/Admin/CarDetailsAdmin";
import AddCarKmdetail from "./Components/Admin/AddCarKmdetail";
import UpdateCarKmDetail from "./Components/Admin/UpdateCarKmDetail";
import UserLogDetail from "./Components/UserPages/UserLogDetail";
import PickupLocationPage from "./Components/UserPages/PickupLocationPage";
import DropLocationPage from "./Components/UserPages/DropLocationPage";
import Chart from "./Components/Admin/Chart";
import Booking from "./Components/Admin/Booking";
import UserHeader from "./Components/HeaderComponent/UserHeader";
import DriverHeader from "./Components/HeaderComponent/DriverHeader";
import DriverManagement from "./Components/Admin/DriverManagement";
import DriverHomePage from "./Components/UserPages/DriverHomePage";
import DriverFeedback from "./Components/UserPages/DriverFeedback";
import DriverMyFeedback from "./Components/UserPages/DriverMyFeedback";
import FeedbackForm from "./Components/UserPages/FeedbackForm";
import MyFeedback from "./Components/UserPages/MyFeedback";
import FeedbackManagement from "./Components/Admin/FeedbackManagement";
import SessionManager from './Components/services/sessionManager';
import DriverRouteProtection from './Components/Common/DriverRouteProtection';

function App(props) {
    // Initialize authentication state on app startup
    useEffect(() => {
        console.log('🚀 App component mounted, initializing session...');
        SessionManager.initializeAuthState(props.dispatch);
        SessionManager.setupTokenExpirationCheck(props.dispatch);
        
        // Validate session integrity
        if (props.authenticated && !SessionManager.validateSession()) {
            console.log('❌ Session validation failed, redirecting to login');
            props.dispatch({ type: 'USER_LOGIN', payload: false });
        }
    }, []);

    // Determine navigation bar based on authentication state and role
    let navBar;
    if(props.authenticated){
        const role_ = AuthService.findrole();
        console.log('Current user role:', role_);
        
        if(role_ === "user"){
            navBar = <Route path="/" component={UserHeader}></Route>  
        }else if(role_ === "admin"){
            navBar = <Route path="/" component={AdminHeader}></Route>  
        }else if(role_ === "driver"){
            navBar = <Route path="/" component={DriverHeader}></Route>  
        } else {
            // Invalid role, show default header
            navBar = <Route path="/" component={Header}></Route>
        }
    }else{
        console.log("User not authenticated, showing default header");
        navBar = <Route path="/" component={Header}></Route>  
    }

  return (
    <Router>
        {navBar}
        <Route path="/" exact component={Homepage}></Route>
      <Switch>
        <Route path="/mainhomepage" component={HomepageAdmin}></Route>
        <Route path="/updatepackage" component={UpdatepackageAdmin}></Route>
        <Route path="/login" component={LoginPage}></Route>
        <Route path="/notloggedinErrorpage" component={UserHomePage}></Route>
        <Route path="/signup" component={Signuppage}></Route>
        <Route path="/adminhomepage" component={HomepageAdmin}></Route>
        <Route path="/addpackagedetail" component={AddpackageAdmin}></Route>
        <Route path="/localnewbooking" component={LocalTourPage}></Route>
        <Route path="/localpackagelist" component={LocalTourPage}></Route>
        <Route path="/tourpackagelist" component={TourPackage}></Route>
        <Route path="/confirmbooking" component={ConfirmBooking}></Route>
        {/* <Route path="/tourconfirmbooking/:currentdetails" component={TourConfirmBooking}></Route> */}
        <Route path="/tourconfirmbooking" component={TourConfirmBooking}></Route> 
        <Route path="/updatepackagedetail/:packagenameid" component={UpdatepackageAdmin}></Route>
        <Route path="/thankyou" component={Thanks}></Route>
        <Route path="/userlocalbookinglist" component={BookingList}></Route>
        <Route path="/usertourbookinglist" component={Tourbookinglist}></Route> 
        <Route path="/allsignedupusers" component={AllsignedUsers}></Route>
        <Route path="/adminAllLocalBookingList" component={AllLocalBooked}></Route>
        <Route path="/adminAllTourbookinglist" component={AllTourBooked}></Route>
        <Route path="/tourbeforeconfirmpage/:packagenameid" component={TourBeforeConfirm}></Route>
        <Route path="/carKilometerDetails" component={CarDetails}></Route>
        <Route path="/carKilometerDetailsAdmin" component={CarDetailsAdmin}></Route>
        <Route path="/addnewcarkmdetails" component={AddCarKmdetail}></Route>
        <Route path="/updatecarkmdetail/:vechicleid" component={UpdateCarKmDetail}></Route>
        <Route path="/userlogdetails" component={UserLogDetail}></Route>
        <Route path="/pickuplocation" component={PickupLocationPage}></Route>
        <Route path="/droplocation" component={DropLocationPage}></Route>
        <Route path="/Admintourchart" component={Chart}></Route>
        <Route path="/Adminbookingdata" component={Booking}></Route>
        <Route path="/admin/drivers" component={DriverManagement}></Route>
        <Route path="/driver/home" component={() => <DriverRouteProtection><DriverHomePage /></DriverRouteProtection>}></Route>
        <Route path="/driver/feedback" component={() => <DriverRouteProtection><DriverMyFeedback /></DriverRouteProtection>}></Route>
        <Route path="/feedback-form" component={FeedbackForm}></Route>
        <Route path="/my-feedback" component={MyFeedback}></Route>
        <Route path="/admin/feedback" component={FeedbackManagement}></Route>


      </Switch>
 <section className="footer">
    <div className="box-container">
      <div className="box">
        <h3>quick links</h3>
        <a href="#"><i className="fas fa-angle-right"></i>language</a>
        <a href="#"><i className="fas fa-angle-right"></i>about</a>
        <a href="#"><i className="fas fa-angle-right"></i>contact</a>
        <a href="#"><i className="fas fa-angle-right"></i>login</a>
      </div>

      <div className="box">
        <h3>extra links</h3>
        <a href="#"><i className="fas fa-angle-right"></i>Privacy policy</a>
        <a href="#"><i className="fas fa-angle-right"></i>Cookie policy</a>
        <a href="#"><i className="fas fa-angle-right"></i>Tearms of service</a>
        <a href="#"><i className="fas fa-angle-right"></i>Company Details</a>
      </div>

      <div className="box">
        <h3>more details</h3>
        <a href="#"><i className="fas fa-angle-right"></i>Explore</a>
        <a href="#"><i className="fas fa-angle-right"></i>Company</a>
        <a href="#"><i className="fas fa-angle-right"></i>Partners</a>
        <a href="#"><i className="fas fa-angle-right"></i>Trips</a>
        <a href="#"><i className="fas fa-angle-right"></i>International Sites</a>
      </div>

      <div className="box">
        <h3>follow us</h3>
        <a href="#"> <i className="fab fa-facebook-f"></i> facebook </a>
        <a href="#"> <i className="fab fa-twitter"></i> twitter </a>
        <a href="#"> <i className="fab fa-instagram"></i> instagram </a>
        <a href="#"> <i className="fab fa-linkedin"></i> linkedin </a>
      </div>
    </div>

  </section>
    </Router>
  );
}

const mapStateToProps = (state) => {
  console.log('Inside Component APP.Js ', state);
  return {
    authenticated: state.authReducer.authenticated
  }
}

export default connect(mapStateToProps, null)(App);


