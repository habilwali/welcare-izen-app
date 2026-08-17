var Player = webapis.avplay;

var UDP_Url = "udp://224.2.2.2:2000";
var TTXModeOn=false;

var listener = {
		onbufferingstart: function () {
            console.log("buffering start");
        },
        onbufferingprogress: function (percent) {
        	console.log("buffering progress...");
        },
        onbufferingcomplete: function () {
			var streamLength = webapis.avplay.getDuration();
        	console.log("buffering complete...");
        	console.log("total time"+streamLength);
        	var trackInfo = webapis.avplay.getTotalTrackInfo();
    		console.log("audio tracks " + JSON.stringify((trackInfo)));
        },
        oncurrentplaytime: function (currentTime) {
        	console.log("current playtime :: " + currentTime);
        	
        },
        onevent: function (eventType, eventData) {
        console.log("hello="+eventType);      	
        	if (eventType == "PLAYER_MSG_TTX_MODE_CHANGE") {
				if (eventData == "TRUE"){
					TTXModeOn = true;	
					console.log("teletext"+TTXModeOn);
				}
				else {
					TTXModeOn = false;
					console.log("teletext"+TTXModeOff);
				}
        	}
			
        	console.log("onevent " + eventType + " data " + eventData);
        	if(eventType === 'PLAYER_MSG_RENDER_DONE'){
        		
        	}
        	
        	if(eventType === 'PLAYER_MSG_STREAM_INFO_READY'){
        		        	var trackInfo = webapis.avplay.getTotalTrackInfo();
        		console.log("audio tracks " + JSON.stringify((trackInfo)));
    			for (var i = 0; i < trackInfo.length; i++) {
    				if ('VIDEO' === trackInfo[i].type) {
    					console.log('fourCC = ' + JSON.parse(trackInfo[i]['extra_info'])['fourCC'] + ' |  Width = ' + JSON.parse(trackInfo[i]['extra_info'])['Width'] + ' | Height = ' +JSON.parse(trackInfo[i]['extra_info'])['Height'] + ' | Bit rate = ' +JSON.parse(trackInfo[i]['extra_info'])['Bit_rate']);
    		        } else if (trackInfo[i].type == 'AUDIO') {
			console.log(trackInfo[i].index + " AUDIO" + JSON.parse(trackInfo[i]["extra_info"])["language"] + " " + trackInfo[i]["extra_info"]);
                    }
                    else  if(trackInfo[i].type == 'TEXT'){
                       	console.log(trackInfo[i].index + " TEXT" + JSON.parse(trackInfo[i]["extra_info"])["track_lang"] + " " + trackInfo[i]["extra_info"]);	
                    }        
			}
    			var key = webapis.tvinfo.TvInfoMenuKey.SUBTITLE_ONOFF_KEY;
  			var value = webapis.tvinfo.TvInfoMenuValue.ON;
  			var onsuccess11 = function() {
  				console.log("subtitle enable");
  			};
  			var onerorr11 = function() {
  				console.log("Problem occured .");
  			};
  			webapis.tvinfo.setMenuValue(key, value, onsuccess11, onerorr11);
        	}

    		var key1 =webapis.tvinfo.TvInfoMenuKey.PRIMARY_AUDIO_LANGUAGE_KEY;
    		var value1 =webapis.tvinfo.TvInfoMenuValue.AUDIO_LANGUAGE_CODE_TUR;
    		
    		var onsuccess1 = function() {
    						console.log("audio language change1");
    					};
    					var onerorr1 = function() {
    						console.log("Problem occured .");
    					};
        	if(eventType === 'PLAYER_MSG_RENDER_DONE'){
        		var trackInfo = webapis.avplay.getTotalTrackInfo();
    			console.log("audio tracks " + JSON.stringify((trackInfo)));
        	}
        },
        onstreamcompleted: function () {
			console.log("stream completed...");
			var onsuccess2 = function() {
				console.log("audio language change2");
			};
			var onerorr2 = function() {
				console.log("Problem occured11 .");
			};
			webapis.avplay.seekTo(0,onsuccess2, onerorr2);
        },
        onerror: function (eventType,eventname) {
           console.log(eventname+" Error has occured: "+eventType);
        },
        onsubtitlechange: function (duration, text, data3, data4) {
            console.log("Subtitle changed: duration = "+duration+" | text = "+text+" | data3 = "+data3+" | data4 = "+data4);
        },
        ondrmevent: function (drmEvent, drmData) {
        	console.log("DRM callback: " + drmEvent + ", data: " + drmData);
        }
    };

function currentTime() {
		  var date = new Date(); 
		  var hh = date.getHours();
		  var mm = date.getMinutes();
		  var ss = date.getSeconds();
		  var session = "AM";
		    
		  if(hh > 12){
		      session = "PM";
		   }
		   hh = (hh < 10) ? "0" + hh : hh;
		   mm = (mm < 10) ? "0" + mm : mm;
		   ss = (ss < 10) ? "0" + ss : ss;
		   var time = hh + ":" + mm + ":" + ss + " " + session;
		  document.getElementById("demo").innerText = time; 
		  var t = setInterval(function(){ currentTime() }, 1000); 
}

//Initialize function
var init = function () {
    // Register keys
    registKeys();

    // Add listener to keydown event
    document.addEventListener('keydown', onKeyDown, false);
    if (webapis.avplay.getState() === 'PLAYING') 
	{
		console.log("player state");
	webapis.avplay.stop();
	webapis.avplay.close();
	}
};

var onKeyDown = function(event) {
	var keyCode = event.keyCode;
	switch(keyCode){
	
		case 49: // 1 key
			console.log("1 is clicked");
			if (webapis.avplay.getState() === 'PLAYING') 
			{
			console.log("player state");
			webapis.avplay.stop();
			webapis.avplay.close();
			}
			play(UDP_Url,false);
			document.getElementById('test').innerHTML +="UDP is Playing...";
    		break;
   }
};

var registKeys = function () {
	"use strict";
	try {
        tizen.tvinputdevice.getSupportedKeys()
            .forEach(function (k){
                if ([
                    '1',
                    '2',
                    '3',
                    '4',
                    '5'
                ].indexOf(k.name) > -1) {
                    tizen.tvinputdevice.registerKey(k.name);
                }
            });
    } catch (e) {
    	document.getElementById('test').innerHTML +='<br/>Could not subscribe keys, exception occurred:'+ e+"<br/>";
    }
};

var play = function(url,type1) {
    document.getElementById('test').innerHTML='url='+url+"<br/>";
	var drmParam = {
			LYNKServer:"107.109.204.194:8080", //"NONE"
			type: type1
	};
	try {
	if (Player.getState() === 'PLAYING') {
		console.log('inside playing');
		Player.setDisplayRect(0, 0, 1920, 1080);
		Player.setListener(listener);
		console.log("change url called");
		if(type1 !=""){
			webapis.avplay.setDrm("LYNK", "Initialize", JSON.stringify(drmParam));
		}
		Player.changeURL(url, 0); //url, resumeTime, mimeType, isVisible
		
		}
	else {
		console.log('inside else');
		Player.open(url);
		Player.setListener(listener);
		Player.setDisplayRect(0, 0, 1920, 1080);
		if(type1 !=""){
			webapis.avplay.setDrm("LYNK", "Initialize", JSON.stringify(drmParam));
		}
		Player.prepareAsync(function() {
			Player.play();
	    });		
	}
	} catch (error) {
		console.log("er");
		throw(error);
		console.log("Error name = "+ error.name + ", Error message = " + error.message);
	}
};



//stop playback
function stop () {
		try {
		if (Player.getState() !== 'NONE') {
			webapis.avplay.stop();
			webapis.avplay.close();

		}
	} catch (error) {
		console.log("Error name = "+ error.name + ", Error message = " + error.message);
	}
}



//window.onload can work without <body onload="">
window.onload = init;