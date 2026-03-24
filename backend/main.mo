import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import OutCall "http-outcalls/outcall";

actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type Language = {
    #english;
    #bosnian;
    #turkish;
  };

  public type UserProfile = {
    language : Language;
    walletAddress : ?Text;
    currentBalance : ?Float;
  };

  public type ChatMessage = {
    sender : Text;
    content : Text;
    timestamp : Int;
  };

  public type ChatSession = {
    messages : List.List<ChatMessage>;
    lastActive : Int;
  };

  public type ChatSessionView = {
    messages : [ChatMessage];
    lastActive : Int;
  };

  public type WelcomeHeadline = {
    english : Text;
    bosnian : Text;
    turkish : Text;
  };

  public type QuestGameTab = {
    english : Text;
    bosnian : Text;
    turkish : Text;
  };

  public type NFTReward = {
    nftId : Nat;
    locationName : Text;
    rewardMessage : Text;
  };

  public type QuestLocation = {
    coordinates : (Float, Float);
  };

  public type GameProgress = {
    discoveredLocations : List.List<Nat>;
    discoveredCount : Nat;
    completedLocations : List.List<Nat>;
    rewards : List.List<NFTReward>;
  };

  public type GameProgressView = {
    discoveredLocations : [Nat];
    discoveredCount : Nat;
    completedLocations : [Nat];
    rewards : [NFTReward];
  };

  public type CameraTab = {
    english : Text;
    bosnian : Text;
    turkish : Text;
  };

  public type QuestGame = {
    questLocations : Map.Map<Nat, QuestLocation>;
    progress : Map.Map<Principal, GameProgress>;
    currentLocation : ?Nat;
    completedLocations : Map.Map<Nat, Bool>;
    rewards : Map.Map<Nat, NFTReward>;
  };

  public type ReceiveTask = {
    completedLocations : Map.Map<Nat, Bool>;
    rewardMileStones : Map.Map<Nat, NFTReward>;
  };

  public type TaskValidator = {
    #unknown;
    #ongoing;
    #completed;
    #claimed;
    #expired;
  };

  public type LocationResult = {
    #success : ?NFTReward;
    #failure;
    #alreadyClaimed;
  };

  public type TaskMetadat = {
    reward : ?NFTReward;
    taskType : ?Text;
    complexity : ?Text;
    description : ?Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let walletSessions = Map.empty<Principal, Text>();
  let icpBalanceCache = Map.empty<Text, Float>();
  let cityGuideImages = Map.empty<Text, Storage.ExternalBlob>();
  let accommodationImages = Map.empty<Text, Storage.ExternalBlob>();
  let hotelImages = Map.empty<Text, Storage.ExternalBlob>();
  let chatSessions = Map.empty<Principal, ChatSession>();
  let historyContent = Map.empty<Text, Text>();
  let accommodationOrderBosnian = List.empty<Text>();
  let accommodationOrderEnglish = List.empty<Text>();
  let accommodationOrderTurkish = List.empty<Text>();

  let questLocations = Map.empty<Nat, QuestLocation>();
  let completedLocations = Map.empty<Nat, Bool>();
  let rewards = Map.empty<Nat, NFTReward>();
  let gameProgress = Map.empty<Principal, GameProgress>();

  let questGameTabLabels = Map.empty<Text, QuestGameTab>();
  let cameraTabLabels = Map.empty<Text, CameraTab>();

  var welcomeHeadline : WelcomeHeadline = {
    english = "Welcome to Tuzla";
    bosnian = "Dobrodošli u Tuzlu";
    turkish = "Tuzla'ya Hoş Geldiniz";
  };

  // Public access - guests can view the welcome headline
  public query func getWelcomeHeadline() : async WelcomeHeadline {
    welcomeHeadline;
  };

  // Quest Game Tab Label Operations
  public shared ({ caller }) func addQuestGameTabLabel(language : Text, tabLabel : QuestGameTab) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can add quest game tab labels");
    };
    questGameTabLabels.add(language, tabLabel);
  };

  // Public access - guests can view quest game tab label
  public query func getQuestGameTabLabel(language : Text) : async ?QuestGameTab {
    questGameTabLabels.get(language);
  };

  public shared ({ caller }) func addCameraTabLabel(language : Text, tabLabel : CameraTab) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can add camera tab labels");
    };
    cameraTabLabels.add(language, tabLabel);
  };

  // Public access - guests can view camera tab labels
  public query func getCameraTabLabel(language : Text) : async ?CameraTab {
    cameraTabLabels.get(language);
  };

  public shared ({ caller }) func addQuestLocation(id : Nat, location : QuestLocation) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can add quest locations");
    };
    questLocations.add(id, location);
  };

  public shared ({ caller }) func addReward(id : Nat, reward : NFTReward) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can add rewards");
    };
    rewards.add(id, reward);
  };

  // Public access - guests can view quest locations
  public query func getQuestLocations() : async [(Nat, QuestLocation)] {
    questLocations.toArray();
  };

  // Public access - guests can view reward information
  public query func getReward(id : Nat) : async ?NFTReward {
    rewards.get(id);
  };

  public shared ({ caller }) func incrementDiscoveredCount() : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can increment discovered count");
    };

    switch (gameProgress.get(caller)) {
      case (null) {
        let newProgress : GameProgress = {
          discoveredLocations = List.empty<Nat>();
          discoveredCount = 1;
          completedLocations = List.empty<Nat>();
          rewards = List.empty<NFTReward>();
        };
        gameProgress.add(caller, newProgress);
      };
      case (?progress) {
        let updatedCount = progress.discoveredCount + 1;
        let completedCount =
          if (updatedCount < 5) { 0 } else if (updatedCount > 15) { 15 } else {
            updatedCount;
          };
        let updatedProgress = {
          progress with
          discoveredCount = updatedCount;
          completedLocations = List.empty<Nat>();
        };
        gameProgress.add(caller, updatedProgress);
      };
    };
  };

  public shared ({ caller }) func claimLocationReward(locationId : Nat) : async LocationResult {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can claim location rewards");
    };

    switch (completedLocations.get(locationId)) {
      case (null) {
        let updatedCompletedLocations = gameProgress.map<Principal, GameProgress, GameProgress>(
          func(_userId, progress) {
            {
              progress with
              discoveredLocations = List.empty<Nat>()
            };
          }
        );
        gameProgress.clear();
        updatedCompletedLocations.entries().forEach(func((k, v)) { gameProgress.add(k, v) });

        #success(null);
      };
      case (?completed) {
        if (completed) {
          switch (rewards.get(locationId)) {
            case (null) { #failure };
            case (?reward) { #success(?reward) };
          };
        } else { #alreadyClaimed };
      };
    };
  };

  // Public access - guests can view location count
  public query func getLocationCount() : async Nat {
    questLocations.size();
  };

  public shared ({ caller }) func completeTask(taskId : Nat) : async ?NFTReward {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can complete tasks");
    };

    switch (rewards.get(taskId)) {
      case (null) { null };
      case (?reward) {
        let updatedLocations = gameProgress.map<Principal, GameProgress, GameProgress>(
          func(_userId, progress) {
            progress;
          }
        );
        gameProgress.clear();
        updatedLocations.entries().forEach(func((k, v)) { gameProgress.add(k, v) });
        ?reward;
      };
    };
  };

  public shared ({ caller }) func completeLocationTask(locationId : Nat) : async ?NFTReward {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can complete location tasks");
    };

    switch (rewards.get(locationId)) {
      case (null) { null };
      case (?reward) {
        let newStatus = false;
        completedLocations.clear();
        completedLocations.add(locationId, newStatus);

        let updatedLocations = gameProgress.map<Principal, GameProgress, GameProgress>(
          func(_userId, progress) {
            progress;
          }
        );
        gameProgress.clear();
        updatedLocations.entries().forEach(func((k, v)) { gameProgress.add(k, v) });
        ?reward;
      };
    };
  };

  // Public access - guests can view reward by ID
  public query func getRewardById(id : Nat) : async ?NFTReward {
    rewards.get(id);
  };

  // Public access - guests can view all rewards
  public query func getAllRewards() : async [(Nat, NFTReward)] {
    rewards.toArray();
  };

  public query ({ caller }) func getCallerRewards() : async [NFTReward] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view their rewards");
    };

    switch (gameProgress.get(caller)) {
      case (null) { [] };
      case (?progress) { progress.rewards.toArray() };
    };
  };

  public query ({ caller }) func getCallerLocationReward(locationId : Nat) : async ?NFTReward {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view their location rewards");
    };

    switch (gameProgress.get(caller)) {
      case (null) { null };
      case (?progress) {
        for ((id, reward) in rewards.entries()) {
          if (id == locationId) { return ?reward };
        };
        null;
      };
    };
  };

  // Public access - guests can view total number of rewards
  public query func getTotalNumRewards() : async Nat {
    rewards.size();
  };

  public query ({ caller }) func getAllProgress() : async {
    completedLocations : [(Nat, Bool)];
    rewards : [(Nat, NFTReward)];
  } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can view all progress");
    };

    {
      completedLocations = completedLocations.toArray();
      rewards = rewards.toArray();
    };
  };

  // City Guide Image Operations - Admin only for modifications
  public shared ({ caller }) func addCityGuideImage(name : Text, image : Storage.ExternalBlob) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can add city guide images");
    };
    cityGuideImages.add(name, image);
  };

  // Public access - guests can view city guide images
  public query func getCityGuideImage(name : Text) : async ?Storage.ExternalBlob {
    cityGuideImages.get(name);
  };

  public query func getAllCityGuideImages() : async [(Text, Storage.ExternalBlob)] {
    cityGuideImages.toArray();
  };

  // City Guide Image - Admin only for modifications
  public shared ({ caller }) func removeCityGuideImage(name : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can remove city guide images");
    };
    cityGuideImages.remove(name);
  };

  // Plug Wallet Operations - Authenticated users only
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Can only view your own profile or must be admin");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getWalletSession() : async ?Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view wallet sessions");
    };
    walletSessions.get(caller);
  };

  public shared ({ caller }) func updateBalanceCache(walletAddress : Text, balance : Float) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can update balance cache");
    };

    switch (walletSessions.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized: No wallet session found for caller");
      };
      case (?sessionAddress) {
        if (sessionAddress != walletAddress) {
          Runtime.trap("Unauthorized: Wallet address does not match caller's session");
        };
      };
    };

    icpBalanceCache.add(walletAddress, balance);

    switch (userProfiles.get(caller)) {
      case (null) { };
      case (?profile) {
        let updatedProfile = {
          language = profile.language;
          walletAddress = profile.walletAddress;
          currentBalance = ?balance;
        };
        userProfiles.add(caller, updatedProfile);
      };
    };
    true;
  };

  public query ({ caller }) func getBalanceCache(walletAddress : Text) : async ?Float {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view wallet balances");
    };

    if (AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return icpBalanceCache.get(walletAddress);
    };

    switch (walletSessions.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized: No wallet session found for caller");
      };
      case (?sessionAddress) {
        if (sessionAddress != walletAddress) {
          Runtime.trap("Unauthorized: Can only view your own wallet balance");
        };
        icpBalanceCache.get(walletAddress);
      };
    };
  };

  public shared ({ caller }) func updateUserBalance(balance : Float) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can update balance");
    };

    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        let updatedProfile = {
          language = profile.language;
          walletAddress = profile.walletAddress;
          currentBalance = ?balance;
        };
        userProfiles.add(caller, updatedProfile);
        true;
      };
    };
  };

  public shared ({ caller }) func setUserWalletAddress(address : Text) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can set wallet address");
    };

    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        let updatedProfile = {
          language = profile.language;
          walletAddress = ?address;
          currentBalance = profile.currentBalance;
        };
        userProfiles.add(caller, updatedProfile);
        walletSessions.add(caller, address);
        true;
      };
    };
  };

  public shared ({ caller }) func addAccommodationImage(name : Text, image : Storage.ExternalBlob) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can add accommodation images");
    };
    accommodationImages.add(name, image);
  };

  // Public access - guests can view accommodation images
  public query func getAccommodationImage(name : Text) : async ?Storage.ExternalBlob {
    accommodationImages.get(name);
  };

  // Public access - guests can view all accommodation images
  public query func getAllAccommodationImages() : async [(Text, Storage.ExternalBlob)] {
    accommodationImages.toArray();
  };

  // Accomodation - Admin only for modifications
  public shared ({ caller }) func removeAccommodationImage(name : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can remove accommodation images");
    };
    accommodationImages.remove(name);
  };

  public shared ({ caller }) func addHotelImage(name : Text, image : Storage.ExternalBlob) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can add hotel images");
    };
    hotelImages.add(name, image);
  };

  public query func getHotelImage(name : Text) : async ?Storage.ExternalBlob {
    hotelImages.get(name);
  };

  // Public access - guests can view all hotel images
  public query func getAllHotelImages() : async [(Text, Storage.ExternalBlob)] {
    hotelImages.toArray();
  };

  public shared ({ caller }) func removeHotelImage(name : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can remove hotel images");
    };
    hotelImages.remove(name);
  };

  // Gemini AI Guide Chat Functionality - Authenticated users only
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func sendMessage(message : Text) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can send messages");
    };

    let url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=AIzaSyAplOVTZ-uCyuuOiXjlGwzs1WqtkEndRfU";
    let headers = [
      { name = "Content-Type"; value = "application/json" },
      { name = "Accept"; value = "application/json" },
    ];
    let body = "{ \"contents\": [{ \"parts\": [{ \"text\": \"" # message # "\" }] }] }";

    await OutCall.httpPostRequest(url, headers, body, transform);
  };

  public shared ({ caller }) func addMessage(message : ChatMessage) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can add messages");
    };

    let session = switch (chatSessions.get(caller)) {
      case (null) {
        let messages = List.empty<ChatMessage>();
        messages.add(message);
        {
          messages;
          lastActive = message.timestamp;
        };
      };
      case (?existingSession) {
        existingSession.messages.add(message);
        {
          messages = existingSession.messages;
          lastActive = message.timestamp;
        };
      };
    };
    chatSessions.add(caller, session);
  };

  public query ({ caller }) func getMessages() : async [ChatMessage] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view messages");
    };

    switch (chatSessions.get(caller)) {
      case (null) { [] };
      case (?session) { session.messages.toArray() };
    };
  };

  public shared ({ caller }) func clearMessages() : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can clear messages");
    };
    chatSessions.remove(caller);
  };

  public query ({ caller }) func getAllSessions() : async [(
    Principal,
    ChatSessionView,
  )] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view all sessions");
    };

    chatSessions.toArray().map(
      func((principal, session)) {
        (
          principal,
          {
            messages = session.messages.toArray();
            lastActive = session.lastActive;
          },
        );
      }
    );
  };

  public query ({ caller }) func getSession(user : Principal) : async ?ChatSessionView {
    if (caller != user and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Can only view your own session or must be admin");
    };

    switch (chatSessions.get(user)) {
      case (null) { null };
      case (?session) {
        ?{
          messages = session.messages.toArray();
          lastActive = session.lastActive;
        };
      };
    };
  };

  public shared ({ caller }) func updateSession(user : Principal, session : ChatSessionView) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can update sessions");
    };

    if (caller != user and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Can only update your own session or must be admin");
    };

    let messages = List.fromArray<ChatMessage>(session.messages);
    let newSession = {
      messages;
      lastActive = session.lastActive;
    };
    chatSessions.add(user, newSession);
  };

  public shared ({ caller }) func deleteSession(user : Principal) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can delete sessions");
    };

    if (caller != user and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Can only delete your own session or must be admin");
    };
    chatSessions.remove(user);
  };

  // History Content Operations
  // Public access - guests can view history content
  public query func getHistoryContent(language : Text) : async ?Text {
    historyContent.get(language);
  };

  public shared ({ caller }) func updateHistoryContent(language : Text, newContent : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can update history content");
    };
    historyContent.add(language, newContent);
  };

  public shared ({ caller }) func clearHistoryContent(language : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can clear history content");
    };
    historyContent.remove(language);
  };

  public shared ({ caller }) func addAccommodationOrder(language : Text, imageNames : [Text]) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can add accommodation order");
    };

    let orderedNames = List.fromArray(imageNames);

    switch (language) {
      case ("bosnian") { accommodationOrderBosnian.clear(); accommodationOrderBosnian.addAll(orderedNames.values()) };
      case ("english") { accommodationOrderEnglish.clear(); accommodationOrderEnglish.addAll(orderedNames.values()) };
      case ("turkish") { accommodationOrderTurkish.clear(); accommodationOrderTurkish.addAll(orderedNames.values()) };
      case (_) { Runtime.trap("Unsupported language") };
    };
  };

  // Public access - guests can view ordered accommodation images
  public query func getOrderedAccommodationImages(language : Text) : async [Storage.ExternalBlob] {
    let orderedNames : List.List<Text> = switch (language) {
      case ("bosnian") { accommodationOrderBosnian };
      case ("english") { accommodationOrderEnglish };
      case ("turkish") { accommodationOrderTurkish };
      case (_) { Runtime.trap("Unsupported language"); List.empty<Text>() };
    };

    func mappedImages(name : Text) : ?Storage.ExternalBlob {
      accommodationImages.get(name);
    };

    let images = orderedNames.values().map(mappedImages).toArray();
    images.filter(func(image) { switch (image) { case (null) { false }; case (_) { true } } }).map(func(image) { switch (image) { case (null) { Runtime.trap("This should never happen") }; case (?img) { img } } });
  };

  public query ({ caller }) func getCallerLanguage() : async ?Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view language preferences");
    };
    switch (userProfiles.get(caller)) {
      case (null) { null };
      case (?profile) {
        switch (profile.language) {
          case (#english) { ?"english" };
          case (#bosnian) { ?"bosnian" };
          case (#turkish) { ?"turkish" };
        };
      };
    };
  };

  public shared ({ caller }) func setCallerLanguage(language : Text) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can set language preferences");
    };

    if (language == "") { Runtime.trap("Language cannot be empty") };

    func toLanguage(language : Text) : ?Language {
      if (language == "english") { ?#english } else if (language == "bosnian") {
        ?#bosnian;
      } else if (language == "turkish") { ?#turkish } else { null };
    };
    switch (toLanguage(language)) {
      case (null) { Runtime.trap("Unsupported language") };
      case (?newLanguage) {
        switch (userProfiles.get(caller)) {
          case (null) { Runtime.trap("Caller has no user profile") };
          case (?profile) {
            let updatedProfile = {
              profile with language = newLanguage
            };
            userProfiles.add(caller, updatedProfile);
          };
        };
      };
    };
    language;
  };

  // Language Switcher Styling Function - Public access for UI styling
  public query func getLanguageSwitcherStyles() : async {
    englishStyles : Text;
    bosnianStyles : Text;
    turkishStyles : Text;
  } {
    {
      englishStyles = "font-bold text-black rounded-xl p-2 bg-opacity-80 shadow-md transition-all ease-in-out duration-300";
      bosnianStyles = "font-bold text-blue-600 rounded-xl p-2 bg-opacity-80 shadow-md transition-all ease-in-out duration-300";
      turkishStyles = "font-bold text-black rounded-xl p-2 bg-opacity-80 shadow-md transition-all ease-in-out duration-300";
    };
  };

  // Public access - guests can view language information
  public query func getLanguages() : async [Language] {
    userProfiles.values().map(func(profile) { profile.language }).toArray();
  };

  // Public access - guests can view user profiles
  public query func getUserProfiles() : async [(Principal, UserProfile)] {
    userProfiles.toArray();
  };

  // Public access - guests can view chat sessions
  public query func getChatSessions() : async [(Principal, ChatSessionView)] {
    let sessions = chatSessions.toArray();
    sessions.map(
      func((principal, session)) {
        (
          principal,
          {
            messages = session.messages.toArray();
            lastActive = session.lastActive;
          },
        );
      }
    );
  };

  // Public access - guests can view balance cache
  public query func getBalanceCacheMap() : async [(Text, Float)] {
    icpBalanceCache.toArray();
  };
};
