import {initializeApp} from 'firebase/app';
import {getAuth,signInAnonymously,onAuthStateChanged} from 'firebase/auth';
import {getDatabase,ref,get,set,update,remove,onValue,query,orderByChild,equalTo,limitToFirst,limitToLast,runTransaction,onDisconnect,orderByValue,startAt,serverTimestamp} from 'firebase/database';
window.FBX={initializeApp,getAuth,signInAnonymously,onAuthStateChanged,getDatabase,ref,get,set,update,remove,onValue,query,orderByChild,equalTo,limitToFirst,limitToLast,runTransaction,onDisconnect,orderByValue,startAt,serverTimestamp};
