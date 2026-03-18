var gui = require("nw.gui");
var curWindow = gui.Window.get();
var http = require("http");

var desktopServerHost = "192.168.178.9";
var desktopServerPort = 5678;
var serverCheckPath = "/config.json";
var retryDelayMs = 3000;
var kioskWindows = [];
var serverReady = false;

var setupWindow = function (screen, url) {
	var win = gui.Window.open('frame.html', {
			position : 'center',
			width : screen.bounds.width,
			height : screen.bounds.height,
			toolbar : false
		});

	win.moveTo(screen.bounds.x, screen.bounds.y);
	win.on('close', function () {
		return false;
	});

	win.url = url;
	win.enterKioskMode();
	kioskWindows.push(win);

};

function checkDesktopServer(callback) {
	var done = false;
	var request = http.get({
		host: desktopServerHost,
		port: desktopServerPort,
		path: serverCheckPath,
		timeout: 2000
	}, function (response) {
		response.resume();
		if (!done) {
			done = true;
			callback(response.statusCode >= 200 && response.statusCode < 500);
		}
	});

	request.on('timeout', function () {
		request.destroy();
		if (!done) {
			done = true;
			callback(false);
		}
	});

	request.on('error', function () {
		if (!done) {
			done = true;
			callback(false);
		}
	});
}

function loadKioskWindows() {
	if (kioskWindows.length) {
		return;
	}

	setupWindow(screens[0], "http://" + desktopServerHost + ":" + desktopServerPort + "/milligan/labsite/#/main?supressVideos=true");
	setupWindow(screens[1], "http://" + desktopServerHost + ":" + desktopServerPort + "/milligan/labsite/#/empty?redir=cameras");
}

function waitForDesktopServer() {
	checkDesktopServer(function (isReady) {
		var statusNode = document.getElementById("status");
		if (statusNode) {
			statusNode.innerHTML = isReady
				? "Desktop server online"
				: "Waiting for desktop server...";
		}

		if (isReady) {
			serverReady = true;
			loadKioskWindows();
			return;
		}

		serverReady = false;
		setTimeout(waitForDesktopServer, retryDelayMs);
	});
}

window.onload = function () {
	document.getElementById("screen_info").innerHTML = string;
	waitForDesktopServer();
};

function ScreenToString(screen) {
	var string = "";
	string += "screen " + screen.id + " ";
	var rect = screen.bounds;
	string += "bound{" + rect.x + ", " + rect.y + ", " + rect.width + ", " + rect.height + "} ";
	rect = screen.work_area;
	string += "work_area{" + rect.x + ", " + rect.y + ", " + rect.width + ", " + rect.height + "} ";
	string += " scaleFactor: " + screen.scaleFactor;
	string += " isBuiltIn: " + screen.isBuiltIn;
	string += "<br>";
	return string;
}

curWindow.toolbar = false

//init must be called once during startup, before any function to gui.Screen can be called
gui.Screen.Init();
var string = "";
var screens = gui.Screen.screens;
// store all the screen information into string
for (var i = 0; i < screens.length; i++) {
	string += ScreenToString(screens[i]);
}
