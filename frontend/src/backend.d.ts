import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface QuestLocation {
    coordinates: [number, number];
}
export interface NFTReward {
    rewardMessage: string;
    nftId: bigint;
    locationName: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type LocationResult = {
    __kind__: "failure";
    failure: null;
} | {
    __kind__: "success";
    success: NFTReward | null;
} | {
    __kind__: "alreadyClaimed";
    alreadyClaimed: null;
};
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ChatSessionView {
    messages: Array<ChatMessage>;
    lastActive: bigint;
}
export interface CameraTab {
    turkish: string;
    bosnian: string;
    english: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface ChatMessage {
    content: string;
    sender: string;
    timestamp: bigint;
}
export interface QuestGameTab {
    turkish: string;
    bosnian: string;
    english: string;
}
export interface UserProfile {
    currentBalance?: number;
    walletAddress?: string;
    language: Language;
}
export interface WelcomeHeadline {
    turkish: string;
    bosnian: string;
    english: string;
}
export enum Language {
    turkish = "turkish",
    bosnian = "bosnian",
    english = "english"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAccommodationImage(name: string, image: ExternalBlob): Promise<void>;
    addAccommodationOrder(language: string, imageNames: Array<string>): Promise<void>;
    addCameraTabLabel(language: string, tabLabel: CameraTab): Promise<void>;
    addCityGuideImage(name: string, image: ExternalBlob): Promise<void>;
    addHotelImage(name: string, image: ExternalBlob): Promise<void>;
    addMessage(message: ChatMessage): Promise<void>;
    addQuestGameTabLabel(language: string, tabLabel: QuestGameTab): Promise<void>;
    addQuestLocation(id: bigint, location: QuestLocation): Promise<void>;
    addReward(id: bigint, reward: NFTReward): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    claimLocationReward(locationId: bigint): Promise<LocationResult>;
    clearHistoryContent(language: string): Promise<void>;
    clearMessages(): Promise<void>;
    completeLocationTask(locationId: bigint): Promise<NFTReward | null>;
    completeTask(taskId: bigint): Promise<NFTReward | null>;
    deleteSession(user: Principal): Promise<void>;
    getAccommodationImage(name: string): Promise<ExternalBlob | null>;
    getAllAccommodationImages(): Promise<Array<[string, ExternalBlob]>>;
    getAllCityGuideImages(): Promise<Array<[string, ExternalBlob]>>;
    getAllHotelImages(): Promise<Array<[string, ExternalBlob]>>;
    getAllProgress(): Promise<{
        completedLocations: Array<[bigint, boolean]>;
        rewards: Array<[bigint, NFTReward]>;
    }>;
    getAllRewards(): Promise<Array<[bigint, NFTReward]>>;
    getAllSessions(): Promise<Array<[Principal, ChatSessionView]>>;
    getBalanceCache(walletAddress: string): Promise<number | null>;
    getBalanceCacheMap(): Promise<Array<[string, number]>>;
    getCallerLanguage(): Promise<string | null>;
    getCallerLocationReward(locationId: bigint): Promise<NFTReward | null>;
    getCallerRewards(): Promise<Array<NFTReward>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCameraTabLabel(language: string): Promise<CameraTab | null>;
    getChatSessions(): Promise<Array<[Principal, ChatSessionView]>>;
    getCityGuideImage(name: string): Promise<ExternalBlob | null>;
    getHistoryContent(language: string): Promise<string | null>;
    getHotelImage(name: string): Promise<ExternalBlob | null>;
    getLanguageSwitcherStyles(): Promise<{
        bosnianStyles: string;
        englishStyles: string;
        turkishStyles: string;
    }>;
    getLanguages(): Promise<Array<Language>>;
    getLocationCount(): Promise<bigint>;
    getMessages(): Promise<Array<ChatMessage>>;
    getOrderedAccommodationImages(language: string): Promise<Array<ExternalBlob>>;
    getQuestGameTabLabel(language: string): Promise<QuestGameTab | null>;
    getQuestLocations(): Promise<Array<[bigint, QuestLocation]>>;
    getReward(id: bigint): Promise<NFTReward | null>;
    getRewardById(id: bigint): Promise<NFTReward | null>;
    getSession(user: Principal): Promise<ChatSessionView | null>;
    getTotalNumRewards(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserProfiles(): Promise<Array<[Principal, UserProfile]>>;
    getWalletSession(): Promise<string | null>;
    getWelcomeHeadline(): Promise<WelcomeHeadline>;
    incrementDiscoveredCount(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    removeAccommodationImage(name: string): Promise<void>;
    removeCityGuideImage(name: string): Promise<void>;
    removeHotelImage(name: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(message: string): Promise<string>;
    setCallerLanguage(language: string): Promise<string>;
    setUserWalletAddress(address: string): Promise<boolean>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateBalanceCache(walletAddress: string, balance: number): Promise<boolean>;
    updateHistoryContent(language: string, newContent: string): Promise<void>;
    updateSession(user: Principal, session: ChatSessionView): Promise<void>;
    updateUserBalance(balance: number): Promise<boolean>;
}
