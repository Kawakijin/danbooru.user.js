// ==UserScript==
// @name         Danbooru - Dock Edit Form
// @author       hdk5
// @version      20261224225845
// @namespace    https://github.com/hdk5/danbooru.user.js
// @homepageURL  https://github.com/Kawakijin/danbooru.user.js
// @updateURL    https://github.com/Kawakijin/danbooru.user.js/raw/refs/heads/master/dist/editform-dock.user.js
// @supportURL   https://github.com/Kawakijin/danbooru.user.js/issues
// @downloadURL  https://github.com/Kawakijin/danbooru.user.js/raw/refs/heads/master/dist/editform-dock.user.js
// @match        *://*.donmai.us/*
// @grant        none
// ==/UserScript==

/* globals
  Danbooru
  $
*/

if ($('#c-posts #a-show').length) {
  const ICONS_URL = $('svg.icon use').attr('href')?.split('#')[0] || '/packs/static/icons-9fcf22a5166a2c24e889.svg';

  const assetWidth = $('body').attr('data-post-image-width');
  const assetHeight = $('body').attr('data-post-image-height');
  const { assetUrl, assetImage } = (() => {
    let assetUrl, assetImage;

    const videoUrl = $('meta[property=\'og:video\']').attr('content');
    const imageUrl = $('meta[property=\'og:image\']').attr('content');

    if (videoUrl) {
      assetUrl = videoUrl;
      assetImage = $(`
        <video
          width="${assetWidth}"
          height="${assetHeight}"
          autoplay="autoplay"
          loop="loop"
          controls="controls"
          class="media-asset-image"
        >
      `);
    }
    else {
      assetUrl = imageUrl;
      assetImage = $(`
        <img
          width="${assetWidth}"
          height="${assetHeight}"
          draggable="false"
          class="media-asset-image"
        >
      `);
    }

    return { assetUrl, assetImage };
  })();

  const assetDesc = (() => {
    const postInfoSize = $('#post-info-size').text();
    const size = /Size: (.*)/.exec(postInfoSize)[1];
    const dims = /\((.*)\)/.exec(postInfoSize)[1];
    return `${size}, ${dims}`;
  })();
  const assetPageUrl = $('#post-info-size a:last-of-type').attr('href');

  const cPosts = $('#c-posts');

  Alpine.data('uploadDialog', () => ({
    upload: null,

    init() {
      this.upload = new Danbooru.UploadPostComponent(this.$el);
      this.upload.initialize();

      this.upload.dock = 'auto';

      const editContainer = this.$el.querySelector('.upload-edit-container');

      const updateEditContainerWidth = (width) => {
        editContainer.style.setProperty('--edit-container-width', width);
      };

      updateEditContainerWidth(this.upload.editContainerWidth);

      this.$watch('upload.editContainerWidth', updateEditContainerWidth);

      this.syncDockMenu();
    },

    setDockAuto() {
      this.upload.dock = 'auto';
      this.syncDockMenu();
    },

    setDockRight() {
      this.upload.dock = 'right';
      this.syncDockMenu();
    },

    setDockBottom() {
      this.upload.dock = 'bottom';
      this.syncDockMenu();
    },

    setDockLeft() {
      this.upload.dock = 'left';
      this.syncDockMenu();
    },

    syncDockMenu() {
      const dock = this.upload.dock;

      this.$el.querySelector('#dock-auto-link')
        .classList.toggle('font-bold', dock === 'auto');

      this.$el.querySelector('#dock-right-link')
        .classList.toggle('font-bold', dock === 'right');

      this.$el.querySelector('#dock-bottom-link')
        .classList.toggle('font-bold', dock === 'bottom');

      this.$el.querySelector('#dock-left-link')
        .classList.toggle('font-bold', dock === 'left');
    },
  }));

  const cUploads = $(`
    <div id="c-uploads">
      <div id="a-show">
        <div id="p-single-asset-upload" class="h-full">
          <div class="upload-container grid gap-2 h-full"
              x-data="uploadDialog"
              x-bind:data-dock="upload.dock"
          >
            <div class="upload-image-container z-10">
              <div
                class="media-asset-component media-asset-component-fit-height media-asset-component-fit-width flex flex-col h-full top-0"
                data-dynamic-height="false"
                data-scroll-on-zoom="true"
              >
                <div class="media-asset-container relative max-h-inherit overflow-hidden mx-auto">
                  <div
                    class="media-asset-zoom-level hidden absolute top-0.5 left-0.5 p-1 m-0.5 leading-none rounded text-xs font-arial font-bold pointer-events-none transition-opacity"
                  >
                    100%
                  </div>
                </div>
                <div class="flex flex-wrap flex-none gap-2 items-center justify-center text-xs my-1">
                  <a href="${assetPageUrl}">${assetDesc}</a>
                </div>
              </div>
            </div>
            <div class="upload-divider px-4 cursor-col-resize"></div>
            <div class="upload-edit-container">
              <div stlye="display: none;" class="post_artist_commentary_original_description">
                <!-- Dummy so related tags doesn't throw -->
                <div class="dtext-editor" x-data="dtextEditorComponent($root)" x-init="editor.initialize({})"></div>
              </div>
              <div class="inline-block float-right mx-1">
                <a class="inactive-link" href="#" aria-expanded="false">
                  <svg class="icon svg-icon close-icon" viewBox="0 0 320 512"><use fill="currentColor" href="${ICONS_URL}#close"></use></svg>
                </a>
              </div>
              <div class="popup-menu inline-block float-right mx-1" data-hide-on-click="true">
                <a class="popup-menu-button inactive-link" href="#" aria-expanded="false">
                  <svg class="icon svg-icon ellipsis-icon" viewBox="0 0 448 512"><use fill="currentColor" href="${ICONS_URL}#ellipsis"></use></svg>
                </a>
                <ul class="popup-menu-content">
                  <li>
                    <a x-on:click="setDockAuto" id="dock-auto-link" title="Rotate your screen to change layout" href="#">
                      <svg class="icon svg-icon rotate-icon" viewBox="0 0 512 512">
                        <use fill="currentColor" href="${ICONS_URL}#rotate"></use>
                      </svg> Automatic
                    </a>
                  </li>
                  <li>
                    <a x-on:click="setDockRight" id="dock-right-link" data-shortcut="shift+r" href="#" title="Shortcut is shift+r">
                      <svg class="icon svg-icon dock-right-icon" viewBox="0 0 1024 1024">
                        <use fill="currentColor" href="${ICONS_URL}#dock-right"></use>
                      </svg> Dock to Right
                    </a>
                  </li>
                  <li>
                    <a x-on:click="setDockBottom" id="dock-bottom-link" data-shortcut="shift+b" href="#" title="Shortcut is shift+b">
                      <svg class="icon svg-icon dock-bottom-icon" viewBox="0 0 1024 1024">
                        <use fill="currentColor" href="${ICONS_URL}#dock-bottom"></use>
                      </svg> Dock to Bottom
                    </a>
                  </li>
                  <li>
                    <a x-on:click="setDockLeft" id="dock-left-link" data-shortcut="shift+l" href="#" title="Shortcut is shift+l">
                      <svg class="icon svg-icon dock-left-icon" viewBox="0 0 1024 1024">
                        <use fill="currentColor" href="${ICONS_URL}#dock-left"></use>
                      </svg> Dock to Left
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `);

  const mediaComponentElement = cUploads.find('.media-asset-component')[0];

  mediaComponentElement.style.setProperty('--header-initial-height', '0px');
  mediaComponentElement.style.setProperty('--header-visible-height', '0px');
  mediaComponentElement.style.setProperty('--media-asset-width', `${assetWidth}px`);
  mediaComponentElement.style.setProperty('--media-asset-height', `${assetHeight}px`);

  cUploads.find('.media-asset-container').append(assetImage);
  cUploads
    .find('.close-icon')
    .closest('div')
    .on('click.danbooru', (e) => {
      Danbooru.Post.close_edit_dialog();
      e.preventDefault();
    });
  cUploads.find('.popup-menu-content a').on('click.danbooru', (e) => {
    e.preventDefault();
  });

  const mediaAssetComponent = new Danbooru.MediaAssetComponent(cUploads.find('.media-asset-component'));

  const editSection = cPosts.find('#edit');

  Danbooru.TagEditorDialog.prototype.open = function () {
    cPosts.detach();

    // Don't load right away in case of shit internet
    assetImage.attr('src', assetUrl);

    editSection.css('display', '');
    editSection.detach();
    cUploads.find('.upload-edit-container').append(editSection);

    $('#page').append(cUploads);

    // This just seems to break everything by double-initializing?
    // Alpine.initTree(cUploads[0]);

    Danbooru.RelatedTag.show();
    mediaAssetComponent.updateHeight();
    mediaAssetComponent.updateZoom();

    $('#post_tag_string').selectEnd();
  };

  Danbooru.Post.close_edit_dialog = function () {
    cUploads.detach();

    editSection.detach();
    cPosts.find('#content').append(editSection);

    $('#page').append(cPosts);
  };
}
