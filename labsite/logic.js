var gui = require("nw.gui");
var curWindow = gui.Window.get();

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

};

window.onload = function () {
	document.getElementById("screen_info").innerHTML = string;

	var screens = gui.Screen.screens;

	var mainWin = gui.Window.get();

	var screen = screens[i];

	setupWindow(screens[0], "http://192.168.178.9:5678/milligan/labsite/#/main?supressVideos=true");
	setupWindow(screens[1], "http://192.168.178.9:5678/milligan/labsite/#/empty?redir=cameras");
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