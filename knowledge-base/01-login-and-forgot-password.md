# Login and Forgot Password

Every role logs in the same way: username and password, then a 6-digit OTP sent to the registered mobile number.

## Login (web)

URL: https://taqdeerloginhatest.najmis.sa/

1. Open the URL. ([image2](images/image2.png))
2. Enter Username and Password. ([image3](images/image3.png))
3. Click **Login**. ([image4](images/image4.png))
4. OTP Verification screen: enter the OTP. **Resend OTP** sends a new one if it expires. ([image5](images/image5.png))
5. Wrong OTP shows: *"The OTP is incorrect or has expired."* ([image6](images/image6.png))
6. Correct OTP opens the **Dashboard**. ([image7](images/image7.png))

## Login (HHD app)

1. Install and launch the HHD app. ([image8](images/image8.jpeg), [image9](images/image9.jpeg))
2. Login screen shows the TAQDEER logo, **User name**, **Password**, **Remember me**, **Forget my password**, **Login** and the version number at the bottom. Enter credentials. ([image10](images/image10.jpeg))
3. Tap **Login**. ([image11](images/image11.png))
4. **Login Verification** screen: "Verification Code", "OTP already sent", six OTP boxes and a countdown "Code will expire in : 05:00 seconds". ([image12](images/image12.jpeg), [image13](images/image13.jpeg))
5. **Resend OTP** appears once the code expires. ([image14](images/image14.png))
6. Wrong OTP shows: *"The OTP is incorrect or has expired."* ([image15](images/image15.jpeg))
7. Correct OTP opens the **Home** screen. What Home shows depends on the role (see each role's page). ([image16](images/image16.jpeg))

## Forgot password (web)

1. Open https://taqdeerloginhatest.najmis.sa/ and click **Forget Password?** ([image17](images/image17.png))
2. Forget Password screen: enter the user's registered email. ([image18](images/image18.png))
3. Click **Send me my login info**. ([image19](images/image19.png))
4. OTP Verification screen: enter the OTP. ([image20](images/image20.png))
5. Reset Password screen: enter **New Password** and **Confirm Password**, then click **Reset Password**. ([image21](images/image21.png), [image22](images/image22.png))
6. If the password meets the rules, a success message is shown with **Click here to return to the login page**. ([image23](images/image23.png))

## Forgot password (HHD app)

1. Launch the app and tap **Forget Password?** (labelled "Forget my password" on the login screen). ([image24](images/image24.jpeg), [image25](images/image25.png))
2. Enter the registered email and tap **Next**. ([image26](images/image26.jpeg), [image27](images/image27.jpeg))
3. Enter the OTP. ([image28](images/image28.jpeg))
4. Reset Password screen: **New Password** and **Confirm New Password**, then **Reset Password**. ([image29](images/image29.png), [image30](images/image30.jpeg))
5. Success message with a **LOGIN** button. ([image31](images/image31.jpeg))

## Things to test

- Wrong username or password.
- Wrong OTP, expired OTP (after 5:00), Resend OTP.
- Remember me (HHD).
- Password that breaks the password rules on reset. The manual says "meets the mentioned requirements" but doesn't list them; read them from the screen.
- New and confirm passwords that don't match.
