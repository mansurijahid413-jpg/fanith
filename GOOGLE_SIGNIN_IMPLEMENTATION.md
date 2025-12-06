# Google Sign-In Implementation Guide

## ✅ What Has Been Implemented

### 1. **Frontend Configuration**

#### Files Modified:

- `src/service/config.ts` - Added Google Sign-In endpoint
- `src/service/rtkQuery/endpoints/authEndpoints.ts` - Added Google Sign-In mutation
- `src/screens/auth/MainAuthScreen.tsx` - Implemented Google Sign-In logic
- `ios/sportrsApp/Info.plist` - Added iOS URL scheme for Google OAuth

### 2. **Google Sign-In Flow**

The implementation follows this flow:

1. **User clicks "Continue with Google" button**
2. **Google Sign-In SDK opens** (native Google account picker)
3. **User selects account and authorizes**
4. **App receives ID token** from Google
5. **Token sent to backend** at endpoint: `POST /api/v1/auth/google-signin`
6. **Backend validates token** and returns user data + access token
7. **User logged in** and redirected to MainStack

### 3. **Configuration Details**

#### Web Client ID (from google-services.json):

```
66077901050-bpne4if7jtl53s38abk5ovdf65rpp3fb.apps.googleusercontent.com
```

#### iOS URL Scheme:

```
com.googleusercontent.apps.66077901050-bpne4if7jtl53s38abk5ovdf65rpp3fb
```

## 🔧 Backend Implementation Required

Your backend needs to implement the following endpoint:

### Endpoint: `POST /api/v1/auth/google-signin`

#### Request Body:

```json
{
  "idToken": "string (Google ID Token)",
  "platform": "android | ios",
  "deviceId": "string (optional)",
  "deviceModel": "string (optional)"
}
```

#### Backend Steps:

1. **Verify the ID token** with Google's token verification API
2. **Extract user information** from the verified token (email, name, profile picture, etc.)
3. **Check if user exists** in your database
   - If exists: Return existing user data
   - If new: Create new user account
4. **Generate access token** for your app
5. **Return response** in the expected format

#### Expected Response:

```json
{
  "success": true,
  "message": "Successfully signed in",
  "data": {
    "accessToken": "your_jwt_token",
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "name": "User Name"
      // ... other user fields
    }
  }
}
```

#### Backend Token Verification (Node.js Example):

```javascript
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

async function verifyGoogleToken(idToken) {
  const ticket = await client.verifyIdToken({
    idToken: idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  return {
    email: payload.email,
    name: payload.name,
    picture: payload.picture,
    googleId: payload.sub,
  };
}
```

## 📱 Testing Instructions

### Android Testing:

1. Make sure you have the SHA-1 certificate fingerprint registered in Firebase Console
2. Run: `npm run android`
3. Click "Continue with Google"
4. Select a Google account
5. Verify the sign-in flow

### iOS Testing:

1. Run: `cd ios && pod install`
2. Run: `npm run ios`
3. Click "Continue with Google"
4. Select a Google account
5. Verify the sign-in flow

## 🔑 Important Notes

### Firebase Configuration:

- ✅ `google-services.json` is already configured for Android
- ⚠️ You may need to add `GoogleService-Info.plist` for iOS if not already present

### SHA-1 Certificate (Android):

Make sure your debug and release SHA-1 certificates are added to Firebase Console:

```bash
# Get debug SHA-1
cd android && ./gradlew signingReport
```

### Error Handling:

The implementation handles these scenarios:

- ✅ User cancels sign-in
- ✅ Sign-in already in progress
- ✅ Google Play Services not available
- ✅ Network errors
- ✅ Backend errors

## 🚀 Next Steps

1. **Implement backend endpoint** as described above
2. **Test on Android device/emulator**
3. **Test on iOS device/simulator** (if needed)
4. **Add GoogleService-Info.plist** for iOS (if not present)
5. **Verify SHA-1 certificates** in Firebase Console

## 📚 Additional Resources

- [Google Sign-In for React Native](https://github.com/react-native-google-signin/google-signin)
- [Firebase Console](https://console.firebase.google.com/)
- [Google Identity Platform](https://developers.google.com/identity)

## 🐛 Troubleshooting

### "DEVELOPER_ERROR" on Android:

- Check SHA-1 certificate is registered in Firebase
- Verify package name matches in google-services.json

### "Sign in failed" on iOS:

- Verify URL scheme is correctly added to Info.plist
- Check GoogleService-Info.plist is present
- Verify bundle identifier matches Firebase configuration

### Backend returns error:

- Check backend endpoint is implemented
- Verify ID token is being sent correctly
- Check backend logs for detailed error messages
