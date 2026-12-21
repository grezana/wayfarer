import { W as WebPlugin, co as ProviderId, cp as Persistence } from "./index-8qpYqzyj.js";
import { g as getAuth, B as applyActionCode, C as createUserWithEmailAndPassword, D as confirmPasswordReset, P as PhoneAuthProvider, y as signInWithCredential, E as deleteUser, H as fetchSignInMethodsForEmail, I as getRedirectResult, O as OAuthProvider, J as isSignInWithEmailLink, K as EmailAuthProvider, L as FacebookAuthProvider, M as GithubAuthProvider, G as GoogleAuthProvider, R as RecaptchaVerifier, N as linkWithPhoneNumber, Q as TwitterAuthProvider, S as reload, U as revokeAccessToken, V as sendEmailVerification, W as sendPasswordResetEmail, X as sendSignInLinkToEmail, Y as setPersistence, Z as signInAnonymously, _ as signInWithCustomToken, $ as signInWithEmailAndPassword, a0 as signInWithEmailLink, a1 as signInWithPhoneNumber, a2 as unlink, a3 as updateEmail, a4 as updatePassword, a5 as updateProfile, a6 as getApp, a7 as connectAuthEmulator, a8 as verifyBeforeUpdateEmail, a9 as signInWithRedirect, z as signInWithPopup, aa as linkWithRedirect, ab as linkWithPopup, ac as linkWithCredential, ad as OAuthCredential, ae as getAdditionalUserInfo, af as inMemoryPersistence, ag as indexedDBLocalPersistence, ah as browserSessionPersistence, ai as browserLocalPersistence } from "./firebase-BDsNgudU.js";
class FirebaseAuthenticationWeb extends WebPlugin {
  constructor() {
    super();
    this.lastConfirmationResult = /* @__PURE__ */ new Map();
    const auth = getAuth();
    auth.onAuthStateChanged((user) => this.handleAuthStateChange(user));
    auth.onIdTokenChanged((user) => void this.handleIdTokenChange(user));
  }
  async applyActionCode(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    return applyActionCode(auth, options.oobCode);
  }
  async createUserWithEmailAndPassword(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const userCredential = await createUserWithEmailAndPassword(auth, options.email, options.password);
    return this.createSignInResult(userCredential, null);
  }
  async confirmPasswordReset(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    return confirmPasswordReset(auth, options.oobCode, options.newPassword);
  }
  async confirmVerificationCode(options) {
    const { verificationCode, verificationId } = options;
    if (!verificationId) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_VERIFICATION_ID_MISSING);
    }
    if (!verificationCode) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_VERIFICATION_CODE_MISSING);
    }
    const confirmationResult = this.lastConfirmationResult.get(verificationId);
    if (!confirmationResult) {
      const credential = PhoneAuthProvider.credential(verificationId, verificationCode);
      const userCredential2 = await signInWithCredential(getAuth(), credential);
      return this.createSignInResult(userCredential2, null);
    }
    const userCredential = await confirmationResult.confirm(verificationCode);
    return this.createSignInResult(userCredential, null);
  }
  async deleteUser(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    return deleteUser(currentUser);
  }
  async fetchSignInMethodsForEmail(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const signInMethods = await fetchSignInMethodsForEmail(auth, options.email);
    return {
      signInMethods
    };
  }
  async getPendingAuthResult() {
    throw this.unimplemented("Not implemented on web.");
  }
  async getCurrentUser(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const userResult = this.createUserResult(auth.currentUser);
    const result = {
      user: userResult
    };
    return result;
  }
  async getIdToken(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    if (!auth.currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    const idToken = await auth.currentUser.getIdToken(options === null || options === void 0 ? void 0 : options.forceRefresh);
    const result = {
      token: idToken || ""
    };
    return result;
  }
  async getIdTokenResult(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    if (!auth.currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    const idTokenResult = await auth.currentUser.getIdTokenResult(options === null || options === void 0 ? void 0 : options.forceRefresh);
    const result = Object.assign(Object.assign({}, idTokenResult), { authTime: Date.parse(idTokenResult.authTime), expirationTime: Date.parse(idTokenResult.expirationTime), issuedAtTime: Date.parse(idTokenResult.issuedAtTime) });
    return result;
  }
  async getRedirectResult() {
    const auth = getAuth();
    const userCredential = await getRedirectResult(auth);
    const authCredential = userCredential ? OAuthProvider.credentialFromResult(userCredential) : null;
    return this.createSignInResult(userCredential, authCredential);
  }
  async getTenantId(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    return {
      tenantId: auth.tenantId
    };
  }
  async isSignInWithEmailLink(options) {
    const auth = getAuth();
    return {
      isSignInWithEmailLink: isSignInWithEmailLink(auth, options.emailLink)
    };
  }
  async linkWithApple(options) {
    const provider = new OAuthProvider(ProviderId.APPLE);
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.linkCurrentUserWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = OAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async linkWithEmailAndPassword(options) {
    const authCredential = EmailAuthProvider.credential(options.email, options.password);
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const userCredential = await this.linkCurrentUserWithCredential(auth, authCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async linkWithEmailLink(options) {
    const authCredential = EmailAuthProvider.credentialWithLink(options.email, options.emailLink);
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const userCredential = await this.linkCurrentUserWithCredential(auth, authCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async linkWithFacebook(options) {
    const provider = new FacebookAuthProvider();
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.linkCurrentUserWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = FacebookAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async linkWithGameCenter() {
    throw this.unimplemented("Not implemented on web.");
  }
  async linkWithGithub(options) {
    const provider = new GithubAuthProvider();
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.linkCurrentUserWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = GithubAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async linkWithGoogle(options) {
    const provider = new GoogleAuthProvider();
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.linkCurrentUserWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = GoogleAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async linkWithMicrosoft(options) {
    const provider = new OAuthProvider(ProviderId.MICROSOFT);
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.linkCurrentUserWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = OAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async linkWithOpenIdConnect(options) {
    const provider = new OAuthProvider(options.providerId);
    this.applySignInOptions(options, provider);
    const userCredential = await this.linkCurrentUserWithPopupOrRedirect(provider, options.mode);
    const authCredential = OAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async linkWithPhoneNumber(options) {
    const auth = getAuth();
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    if (!options.phoneNumber) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_PHONE_NUMBER_MISSING);
    }
    if (!options.recaptchaVerifier || !(options.recaptchaVerifier instanceof RecaptchaVerifier)) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_RECAPTCHA_VERIFIER_MISSING);
    }
    try {
      const confirmationResult = await linkWithPhoneNumber(currentUser, options.phoneNumber, options.recaptchaVerifier);
      const { verificationId } = confirmationResult;
      this.lastConfirmationResult.set(verificationId, confirmationResult);
      const event = {
        verificationId
      };
      this.notifyListeners(FirebaseAuthenticationWeb.PHONE_CODE_SENT_EVENT, event);
    } catch (error) {
      const event = {
        message: this.getErrorMessage(error),
        code: this.getErrorCode(error)
      };
      this.notifyListeners(FirebaseAuthenticationWeb.PHONE_VERIFICATION_FAILED_EVENT, event);
    }
  }
  async linkWithPlayGames() {
    throw this.unimplemented("Not implemented on web.");
  }
  async linkWithTwitter(options) {
    const provider = new TwitterAuthProvider();
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.linkCurrentUserWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = TwitterAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async linkWithYahoo(options) {
    const provider = new OAuthProvider(ProviderId.YAHOO);
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.linkCurrentUserWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = OAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async reload(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    return reload(currentUser);
  }
  async revokeAccessToken(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    return revokeAccessToken(auth, options.token);
  }
  async sendEmailVerification(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    return sendEmailVerification(currentUser, options === null || options === void 0 ? void 0 : options.actionCodeSettings);
  }
  async sendPasswordResetEmail(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    return sendPasswordResetEmail(auth, options.email, options.actionCodeSettings);
  }
  async sendSignInLinkToEmail(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    return sendSignInLinkToEmail(auth, options.email, options.actionCodeSettings);
  }
  async setLanguageCode(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    auth.languageCode = options.languageCode;
  }
  async setPersistence(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    switch (options.persistence) {
      case Persistence.BrowserLocal:
        await setPersistence(auth, browserLocalPersistence);
        break;
      case Persistence.BrowserSession:
        await setPersistence(auth, browserSessionPersistence);
        break;
      case Persistence.IndexedDbLocal:
        await setPersistence(auth, indexedDBLocalPersistence);
        break;
      case Persistence.InMemory:
        await setPersistence(auth, inMemoryPersistence);
        break;
    }
  }
  async setTenantId(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    auth.tenantId = options.tenantId;
  }
  async signInAnonymously(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const userCredential = await signInAnonymously(auth);
    return this.createSignInResult(userCredential, null);
  }
  async signInWithApple(options) {
    const provider = new OAuthProvider(ProviderId.APPLE);
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.signInWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = OAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async signInWithCustomToken(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const userCredential = await signInWithCustomToken(auth, options.token);
    return this.createSignInResult(userCredential, null);
  }
  async signInWithEmailAndPassword(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const userCredential = await signInWithEmailAndPassword(auth, options.email, options.password);
    return this.createSignInResult(userCredential, null);
  }
  async signInWithEmailLink(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const userCredential = await signInWithEmailLink(auth, options.email, options.emailLink);
    return this.createSignInResult(userCredential, null);
  }
  async signInWithFacebook(options) {
    const provider = new FacebookAuthProvider();
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.signInWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = FacebookAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async signInWithGithub(options) {
    const provider = new GithubAuthProvider();
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.signInWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = GithubAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async signInWithGoogle(options) {
    const provider = new GoogleAuthProvider();
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.signInWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = GoogleAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async signInWithMicrosoft(options) {
    const provider = new OAuthProvider(ProviderId.MICROSOFT);
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.signInWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = OAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async signInWithOpenIdConnect(options) {
    const provider = new OAuthProvider(options.providerId);
    this.applySignInOptions(options, provider);
    const userCredential = await this.signInWithPopupOrRedirect(provider, options.mode);
    const authCredential = OAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async signInWithPhoneNumber(options) {
    if (!options.phoneNumber) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_PHONE_NUMBER_MISSING);
    }
    if (!options.recaptchaVerifier || !(options.recaptchaVerifier instanceof RecaptchaVerifier)) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_RECAPTCHA_VERIFIER_MISSING);
    }
    const auth = getAuth();
    try {
      const confirmationResult = await signInWithPhoneNumber(auth, options.phoneNumber, options.recaptchaVerifier);
      const { verificationId } = confirmationResult;
      this.lastConfirmationResult.set(verificationId, confirmationResult);
      const event = {
        verificationId
      };
      this.notifyListeners(FirebaseAuthenticationWeb.PHONE_CODE_SENT_EVENT, event);
    } catch (error) {
      const event = {
        message: this.getErrorMessage(error),
        code: this.getErrorCode(error)
      };
      this.notifyListeners(FirebaseAuthenticationWeb.PHONE_VERIFICATION_FAILED_EVENT, event);
    }
  }
  async signInWithPlayGames() {
    throw this.unimplemented("Not implemented on web.");
  }
  async signInWithGameCenter() {
    throw this.unimplemented("Not implemented on web.");
  }
  async signInWithTwitter(options) {
    const provider = new TwitterAuthProvider();
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.signInWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = TwitterAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async signInWithYahoo(options) {
    const provider = new OAuthProvider(ProviderId.YAHOO);
    this.applySignInOptions(options || {}, provider);
    const userCredential = await this.signInWithPopupOrRedirect(provider, options === null || options === void 0 ? void 0 : options.mode);
    const authCredential = OAuthProvider.credentialFromResult(userCredential);
    return this.createSignInResult(userCredential, authCredential);
  }
  async signOut(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    await auth.signOut();
  }
  async unlink(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    if (!auth.currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    const user = await unlink(auth.currentUser, options.providerId);
    const userResult = this.createUserResult(user);
    const result = {
      user: userResult
    };
    return result;
  }
  async updateEmail(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    return updateEmail(currentUser, options.newEmail);
  }
  async updatePassword(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    return updatePassword(currentUser, options.newPassword);
  }
  async updateProfile(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    return updateProfile(currentUser, {
      displayName: options.displayName,
      photoURL: options.photoUrl
    });
  }
  async useAppLanguage(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    auth.useDeviceLanguage();
  }
  async useEmulator(options) {
    const auth = getAuth(getApp(options === null || options === void 0 ? void 0 : options.appName));
    const port = options.port || 9099;
    const scheme = options.scheme || "http";
    const connectOptions = options.disableWarnings === void 0 ? void 0 : { disableWarnings: options.disableWarnings };
    if (options.host.includes("://")) {
      connectAuthEmulator(auth, `${options.host}:${port}`, connectOptions);
    } else {
      connectAuthEmulator(auth, `${scheme}://${options.host}:${port}`, connectOptions);
    }
  }
  async verifyBeforeUpdateEmail(options) {
    const auth = await this.getAuthInstance(options === null || options === void 0 ? void 0 : options.appName);
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    return verifyBeforeUpdateEmail(currentUser, options === null || options === void 0 ? void 0 : options.newEmail, options === null || options === void 0 ? void 0 : options.actionCodeSettings);
  }
  handleAuthStateChange(user) {
    const userResult = this.createUserResult(user);
    const change = {
      user: userResult
    };
    this.notifyListeners(FirebaseAuthenticationWeb.AUTH_STATE_CHANGE_EVENT, change, true);
  }
  async handleIdTokenChange(user) {
    if (!user) {
      return;
    }
    const idToken = await user.getIdToken(false);
    const result = {
      token: idToken
    };
    this.notifyListeners(FirebaseAuthenticationWeb.ID_TOKEN_CHANGE_EVENT, result, true);
  }
  applySignInOptions(options, provider) {
    if (options.customParameters) {
      const customParameters = {};
      options.customParameters.map((parameter) => {
        customParameters[parameter.key] = parameter.value;
      });
      provider.setCustomParameters(customParameters);
    }
    if (options.scopes) {
      for (const scope of options.scopes) {
        provider.addScope(scope);
      }
    }
  }
  signInWithPopupOrRedirect(provider, mode) {
    const auth = getAuth();
    if (mode === "redirect") {
      return signInWithRedirect(auth, provider);
    } else {
      return signInWithPopup(auth, provider);
    }
  }
  linkCurrentUserWithPopupOrRedirect(provider, mode) {
    const auth = getAuth();
    if (!auth.currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    if (mode === "redirect") {
      return linkWithRedirect(auth.currentUser, provider);
    } else {
      return linkWithPopup(auth.currentUser, provider);
    }
  }
  linkCurrentUserWithCredential(auth, credential) {
    if (!auth.currentUser) {
      throw new Error(FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN);
    }
    return linkWithCredential(auth.currentUser, credential);
  }
  requestAppTrackingTransparencyPermission() {
    throw this.unimplemented("Not implemented on web.");
  }
  checkAppTrackingTransparencyPermission() {
    throw this.unimplemented("Not implemented on web.");
  }
  createSignInResult(userCredential, authCredential) {
    const userResult = this.createUserResult((userCredential === null || userCredential === void 0 ? void 0 : userCredential.user) || null);
    const credentialResult = this.createCredentialResult(authCredential);
    const additionalUserInfoResult = this.createAdditionalUserInfoResult(userCredential);
    const result = {
      user: userResult,
      credential: credentialResult,
      additionalUserInfo: additionalUserInfoResult
    };
    return result;
  }
  createCredentialResult(credential) {
    if (!credential) {
      return null;
    }
    const result = {
      providerId: credential.providerId
    };
    if (credential instanceof OAuthCredential) {
      result.accessToken = credential.accessToken;
      result.idToken = credential.idToken;
      result.secret = credential.secret;
    }
    return result;
  }
  createUserResult(user) {
    if (!user) {
      return null;
    }
    const result = {
      displayName: user.displayName,
      email: user.email,
      emailVerified: user.emailVerified,
      isAnonymous: user.isAnonymous,
      metadata: this.createUserMetadataResult(user.metadata),
      phoneNumber: user.phoneNumber,
      photoUrl: user.photoURL,
      providerData: this.createUserProviderDataResult(user.providerData),
      providerId: user.providerId,
      tenantId: user.tenantId,
      uid: user.uid
    };
    return result;
  }
  createUserMetadataResult(metadata) {
    const result = {};
    if (metadata.creationTime) {
      result.creationTime = Date.parse(metadata.creationTime);
    }
    if (metadata.lastSignInTime) {
      result.lastSignInTime = Date.parse(metadata.lastSignInTime);
    }
    return result;
  }
  createUserProviderDataResult(providerData) {
    return providerData.map((data) => ({
      displayName: data.displayName,
      email: data.email,
      phoneNumber: data.phoneNumber,
      photoUrl: data.photoURL,
      providerId: data.providerId,
      uid: data.uid
    }));
  }
  createAdditionalUserInfoResult(credential) {
    if (!credential) {
      return null;
    }
    const additionalUserInfo = getAdditionalUserInfo(credential);
    if (!additionalUserInfo) {
      return null;
    }
    const { isNewUser, profile, providerId, username } = additionalUserInfo;
    const result = {
      isNewUser
    };
    if (providerId !== null) {
      result.providerId = providerId;
    }
    if (profile !== null) {
      result.profile = profile;
    }
    if (username !== null && username !== void 0) {
      result.username = username;
    }
    return result;
  }
  async getAuthInstance(appName) {
    const auth = getAuth(getApp(appName));
    if (appName) {
      await auth.authStateReady();
    }
    return auth;
  }
  getErrorCode(error) {
    if (error instanceof Object && "code" in error && typeof error["code"] === "string") {
      return error["code"];
    }
    return void 0;
  }
  getErrorMessage(error) {
    if (error instanceof Object && "message" in error && typeof error["message"] === "string") {
      return error["message"];
    }
    return JSON.stringify(error);
  }
}
FirebaseAuthenticationWeb.AUTH_STATE_CHANGE_EVENT = "authStateChange";
FirebaseAuthenticationWeb.ID_TOKEN_CHANGE_EVENT = "idTokenChange";
FirebaseAuthenticationWeb.PHONE_CODE_SENT_EVENT = "phoneCodeSent";
FirebaseAuthenticationWeb.PHONE_VERIFICATION_FAILED_EVENT = "phoneVerificationFailed";
FirebaseAuthenticationWeb.ERROR_NO_USER_SIGNED_IN = "No user is signed in.";
FirebaseAuthenticationWeb.ERROR_PHONE_NUMBER_MISSING = "phoneNumber must be provided.";
FirebaseAuthenticationWeb.ERROR_RECAPTCHA_VERIFIER_MISSING = "recaptchaVerifier must be provided and must be an instance of RecaptchaVerifier.";
FirebaseAuthenticationWeb.ERROR_VERIFICATION_CODE_MISSING = "verificationCode must be provided.";
FirebaseAuthenticationWeb.ERROR_VERIFICATION_ID_MISSING = "verificationId must be provided.";
export {
  FirebaseAuthenticationWeb
};
