
(function () {
  var items = document.querySelectorAll('#tv-bottom-bar .tv-item');
  var index = 0;
  var bar = document.getElementById('tv-bottom-bar');

  function setFocus() {
    for (var i = 0; i < items.length; i++) {
      items[i].className = 'tv-item' + (i === index ? ' active' : '');
    }
  }

  function action(type) {
    switch (type) {
      case 'menu':
        console.log('Menu clicked');
        break;

      case 'fullscreen':
        console.log('Fullscreen toggle');
        break;

      case 'category':
        console.log('Select category');
        break;

      case 'channel':
        console.log('Select channel');
        break;
    }
  }

  document.addEventListener('keydown', function (e) {
    var key = e.keyCode;

    // LEFT
    if (key === 37) {
      index = (index - 1 + items.length) % items.length;
      setFocus();
    }

    // RIGHT
    else if (key === 39) {
      index = (index + 1) % items.length;
      setFocus();
    }

    // ENTER / OK
    else if (key === 13) {
      action(items[index].getAttribute('data-action'));
    }

    // UP → show bar
    else if (key === 38) {
      bar.style.display = 'flex';
      setFocus();
    }

    // DOWN → hide bar
    else if (key === 40) {
      bar.style.display = 'none';
    }
  });

  setFocus();
})();

