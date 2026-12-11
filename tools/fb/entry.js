import {initializeApp} from 'firebase/app';
import {getAuth,signInAnonymously,onAuthStateChanged,connectAuthEmulator} from 'firebase/auth';
import {getDatabase,ref,get,set,update,remove,onValue,query,orderByChild,equalTo,limitToFirst,limitToLast,runTransaction,onDisconnect,orderByValue,startAt,serverTimestamp,connectDatabaseEmulator,off} from 'firebase/database';
window.FBX={initializeApp,getAuth,signInAnonymously,onAuthStateChanged,connectAuthEmulator,getDatabase,ref,get,set,update,remove,onValue,query,orderByChild,equalTo,limitToFirst,limitToLast,runTransaction,onDisconnect,orderByValue,startAt,serverTimestamp,connectDatabaseEmulator,off};
