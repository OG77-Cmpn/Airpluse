# Air Pulse Health (47)

Build a full-stack web application called **AirPluse** with the tagline **“Feel the Pulse of the Air.”**

The platform should monitor air quality in real time and increase public health awareness by translating pollution data into simple health advice.

TECH STACK
Use modern full-stack JavaScript technologies:

* Frontend: HTML, CSS, JavaScript (or React if needed)
* Backend: Node.js with Express
* Database: MongoDB (or Firebase as alternative)
* API integration for real-time air quality data
* Authentication system with Google and Facebook login

DESIGN REQUIREMENTS

* Clean modern environmental design
* Color theme: blue and light green mixture
* Responsive for desktop and mobile
* Use icons, cards, and graphs
* Display the AirPluse logo in the header
* Show the tagline “Feel the Pulse of the Air” on the homepage hero section

MAIN FEATURES

1. REAL-TIME AIR QUALITY MONITORING
   Integrate an Air Quality API such as OpenWeather Air Pollution API.

Features:

* Detect user location using browser GPS
* Allow manual search by:

  * city
  * region
  * area
* Display AQI value immediately on the dashboard
* Show AQI category (Good, Moderate, Unhealthy, etc.)
* Color-coded AQI scale

2. REAL-TIME DATA VISUALIZATION
   Add dynamic graphs using Chart.js:

* AQI trend graph
* Pollutant levels like PM2.5, PM10, CO

3. HEALTH IMPACT TRANSLATOR
   Convert AQI numbers into simple health advice such as:

* Safe air
* Sensitive people should be careful
* Avoid outdoor exercise
* Stay indoors and wear a mask

4. POLLUTION CAUSE ANALYSIS
   If pollution level is high, show possible causes such as:

* traffic
* construction dust
* industrial emissions
* garbage burning

5. USER AUTHENTICATION SYSTEM
   Create login and signup system with:

* Email and password login
* Confirm password field (user must manually type it)
* Sign in with Google
* Sign in with Facebook

6. USER AND ADMIN ROLES
   Implement two roles:

USER

* check AQI
* report pollution
* submit complaints

ADMIN

* login using a special admin authorization code
* view all complaints
* manage pollution reports

Create an admin dashboard showing:

* all complaints
* location of reports
* pollution types

7. POLLUTION REPORT SYSTEM
   Create a complaint submission form where users can report:

* garbage burning
* vehicle smoke
* construction pollution
* industrial pollution

Store all reports in the database.

8. MY COMPLAINTS SECTION
   Users should be able to see the complaints they submitted.

9. MULTI-LANGUAGE SUPPORT
   Add a language switcher supporting:

* English
* Hindi
* Marathi

10. CONTACT PAGE
    Create a contact page with Indian details:
    Phone: +91 98765 43210
    Email: [support@airpluse.in](mailto:support@airpluse.in)
    Location: India

11. ERROR HANDLING
    If location access is denied or API fails:

* show fallback message
* allow manual city search

GOAL
Build AirPluse as a fully functional **real-time air quality monitoring and public awareness platform** with location-based data, pollution reporting, and an admin management system.
the theme should be mixture of light green and blue colour mixture

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/994946f6-fd93-4e7a-b3d1-ff6bcbdde1dc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
