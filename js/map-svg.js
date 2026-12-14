/* Static SVG world map controller (Natural Earth projection) */
(function (global) {
  'use strict';

  var MAP_W = 360;
  var MAP_H = 161.9;
  var FULL_WORLD_BOX = [0, 0, MAP_W, MAP_H];
  var MIN_VIEWBOX_WIDTH = 50;
  var NE_SCALE = 62.879638;
  var NE_Y_TOP = 1.371945;
  var NE_TOP_PAD = 7.0;

  var CONTINENT_ZOOM_BOXES = {
    "North America": [
        19.1,
        12.0,
        128.2,
        74.2
    ],
    "South America": [
        94.6,
        73.8,
        63.4,
        84.0
    ],
    "Europe": [
        163.4,
        13.9,
        58.5,
        45.6
    ],
    "Africa": [
        156.9,
        47.1,
        78.7,
        90.1
    ],
    "Asia": [
        205.1,
        10.2,
        135.8,
        98.1
    ],
    "Oceania": [
        267.5,
        87.1,
        88.5,
        63.3
    ]
};

  var WORLD_LAND_GROUPS = "<g data-continent=\"North America\"><path d=\"M111.9,71.2 L115.8,72.6 L109.9,73.0 L111.9,71.2 Z\" class=\"map-land\" /><path d=\"M105.7,68.0 L110.5,70.8 L100.6,69.0 L105.7,68.0 Z\" class=\"map-land\" /><path d=\"M133.2,37.2 L134.7,41.6 L129.7,40.5 L133.2,37.2 Z\" class=\"map-land\" /><path d=\"M116.3,22.0 L119.1,23.9 L113.6,24.1 L116.3,22.0 Z\" class=\"map-land\" /><path d=\"M114.6,18.4 L115.6,20.5 L120.4,18.2 L120.2,20.2 L108.2,25.5 L105.3,28.6 L106.2,30.6 L113.3,32.5 L113.6,36.7 L115.1,33.1 L118.6,31.1 L120.0,25.2 L123.4,25.1 L126.3,29.4 L129.6,27.2 L134.0,35.8 L124.5,37.8 L119.4,41.4 L125.2,38.8 L124.8,42.0 L128.8,42.4 L123.3,45.0 L124.7,43.1 L122.3,43.3 L112.3,52.0 L112.4,49.8 L112.1,53.8 L106.0,58.4 L105.5,65.3 L103.1,59.9 L91.2,61.9 L89.6,71.9 L93.5,72.5 L98.6,69.5 L96.0,75.7 L101.2,76.4 L100.4,81.0 L102.5,83.5 L106.9,83.7 L111.9,79.6 L111.7,83.2 L113.7,79.8 L121.2,81.4 L131.0,88.6 L131.8,93.4 L141.8,96.4 L146.9,101.3 L141.8,117.5 L135.8,120.8 L131.5,131.4 L127.3,130.9 L129.3,134.3 L122.9,138.8 L124.7,140.5 L122.2,143.7 L124.2,146.6 L121.9,152.6 L118.2,151.0 L115.5,145.0 L116.6,140.2 L115.5,141.2 L114.1,115.2 L102.4,100.1 L102.7,94.4 L106.4,89.1 L105.5,84.0 L102.9,85.3 L97.1,78.5 L82.6,73.0 L75.6,58.0 L78.1,67.6 L75.9,65.8 L70.5,48.5 L74.5,40.0 L75.7,41.1 L76.6,39.0 L73.6,29.5 L65.7,26.7 L60.6,28.4 L63.3,26.3 L45.8,33.3 L56.1,28.7 L52.0,28.9 L51.5,26.1 L58.9,22.8 L54.3,22.0 L59.5,21.6 L58.2,19.4 L68.8,16.6 L99.8,20.4 L109.2,20.4 L111.6,18.8 L110.6,17.8 L112.7,16.1 L114.6,18.4 Z\" class=\"map-land\" /><path d=\"M100.3,15.0 L105.6,15.1 L107.3,17.9 L97.4,19.3 L95.6,17.9 L99.5,17.5 L95.4,16.4 L100.3,15.0 Z\" class=\"map-land\" /><path d=\"M119.6,15.0 L128.8,16.4 L134.2,20.9 L132.0,22.6 L129.4,21.4 L130.7,24.2 L127.7,23.9 L129.0,25.6 L121.2,23.3 L126.4,20.5 L116.1,16.7 L119.6,15.0 Z\" class=\"map-land\" /><path d=\"M110.4,14.4 L111.5,16.3 L108.0,15.6 L110.4,14.4 Z\" class=\"map-land\" /><path d=\"M114.7,15.4 L113.2,14.7 L117.3,14.3 L114.7,15.4 Z\" class=\"map-land\" /><path d=\"M94.4,16.6 L91.0,16.1 L93.9,13.9 L99.7,14.7 L94.4,16.6 Z\" class=\"map-land\" /><path d=\"M113.8,11.8 L112.7,13.4 L110.2,12.8 L113.8,11.8 Z\" class=\"map-land\" /><path d=\"M106.9,12.3 L108.0,12.9 L99.5,13.2 L106.9,12.3 Z\" class=\"map-land\" /><path d=\"M116.6,11.6 L125.3,13.4 L114.8,11.8 L116.6,11.6 Z\" class=\"map-land\" /><path d=\"M123.5,9.5 L120.0,10.6 L117.6,9.1 L123.5,9.5 Z\" class=\"map-land\" /><path d=\"M137.6,7.0 L141.4,7.3 L129.9,9.7 L130.4,10.3 L125.5,12.4 L119.7,12.1 L123.4,11.2 L121.9,10.5 L124.5,9.7 L124.0,9.0 L127.5,8.8 L122.3,7.8 L137.6,7.0 Z\" class=\"map-land\" /><path d=\"M163.2,7.0 L167.1,7.2 L160.0,7.6 L172.3,8.2 L167.1,9.1 L168.6,9.1 L167.1,10.2 L167.6,11.7 L165.4,11.9 L166.6,13.9 L162.5,15.8 L164.4,17.3 L161.0,17.7 L164.0,17.8 L150.2,22.2 L146.1,27.4 L140.8,24.0 L140.2,20.5 L143.3,18.0 L140.5,18.3 L143.2,17.4 L140.5,16.3 L140.1,12.9 L131.5,10.8 L140.5,7.9 L163.2,7.0 Z\" class=\"map-land\" /></g><g data-continent=\"South America\"><path d=\"M124.6,152.7 L127.1,153.6 L118.5,151.6 L124.6,152.7 Z\" class=\"map-land\" /></g><g data-continent=\"Europe\"><path d=\"M174.4,35.5 L171.7,36.1 L172.1,33.9 L174.6,32.5 L174.4,35.5 Z\" class=\"map-land\" /><path d=\"M177.6,28.9 L181.2,36.7 L175.6,38.0 L177.6,33.8 L175.0,30.9 L177.6,28.9 Z\" class=\"map-land\" /><path d=\"M169.2,21.2 L169.8,22.5 L165.8,24.1 L161.8,22.0 L169.2,21.2 Z\" class=\"map-land\" /><path d=\"M191.9,9.4 L194.1,10.0 L190.7,11.8 L186.8,9.5 L191.9,9.4 Z\" class=\"map-land\" /><path d=\"M196.3,8.9 L197.7,9.2 L191.2,8.9 L196.3,8.9 Z\" class=\"map-land\" /></g><g data-continent=\"Africa\"><path d=\"M227.5,108.3 L223.7,121.0 L220.8,121.0 L221.9,111.2 L226.7,106.6 L227.5,108.3 Z\" class=\"map-land\" /></g><g data-continent=\"Asia\"><path d=\"M283.6,100.8 L290.2,102.5 L280.5,100.9 L283.6,100.8 Z\" class=\"map-land\" /><path d=\"M308.1,94.6 L309.4,97.0 L312.1,95.1 L318.1,97.5 L323.3,105.0 L317.9,101.7 L311.1,102.5 L311.6,99.2 L304.7,94.3 L308.1,94.6 Z\" class=\"map-land\" /><path d=\"M299.6,91.7 L294.9,93.0 L297.8,94.0 L296.1,95.4 L297.6,99.1 L295.6,96.2 L293.9,99.2 L294.7,92.7 L299.6,91.7 Z\" class=\"map-land\" /><path d=\"M280.9,99.7 L270.9,87.2 L279.2,93.2 L280.9,99.7 Z\" class=\"map-land\" /><path d=\"M292.6,91.3 L290.9,97.7 L285.3,96.5 L284.3,93.7 L291.3,85.7 L293.7,87.3 L292.6,91.3 Z\" class=\"map-land\" /><path d=\"M300.4,84.0 L299.7,87.1 L296.2,85.3 L300.4,84.0 Z\" class=\"map-land\" /><path d=\"M292.8,83.0 L291.6,84.0 L293.5,80.7 L292.8,83.0 Z\" class=\"map-land\" /><path d=\"M294.1,72.8 L297.7,79.4 L293.6,76.7 L294.1,72.8 Z\" class=\"map-land\" /><path d=\"M305.8,52.0 L302.8,56.1 L298.3,55.7 L299.2,58.9 L297.1,56.4 L301.8,53.8 L303.9,47.3 L305.8,52.0 Z\" class=\"map-land\" /><path d=\"M304.4,44.3 L306.3,45.3 L302.5,47.1 L301.9,42.8 L304.4,44.3 Z\" class=\"map-land\" /><path d=\"M299.7,37.2 L301.7,42.4 L295.9,33.5 L299.7,37.2 Z\" class=\"map-land\" /><path d=\"M315.3,22.6 L313.8,23.0 L317.8,25.3 L308.1,27.8 L311.6,32.9 L310.5,36.9 L304.9,30.9 L306.2,25.0 L301.3,26.2 L302.0,28.4 L292.0,28.5 L289.8,33.0 L296.8,35.7 L298.2,42.0 L292.5,49.2 L296.1,54.4 L294.0,55.1 L290.6,49.3 L287.3,50.2 L286.7,47.8 L284.4,49.8 L289.0,51.7 L287.2,54.5 L291.9,61.9 L288.1,68.0 L279.3,71.3 L283.6,78.4 L280.2,83.8 L274.8,78.4 L274.4,83.1 L279.6,91.9 L273.7,84.6 L271.6,74.5 L268.9,75.6 L265.2,68.0 L255.8,75.7 L253.8,84.5 L247.9,69.6 L246.0,70.2 L241.5,65.1 L233.1,64.7 L223.9,60.0 L228.2,66.6 L232.1,64.0 L235.8,68.5 L232.1,74.2 L221.3,79.3 L212.0,60.5 L211.2,62.6 L209.6,60.2 L220.5,80.3 L228.5,81.4 L217.4,98.4 L218.6,109.6 L212.6,115.2 L213.0,120.0 L205.6,129.7 L197.6,131.9 L191.1,113.3 L193.0,105.1 L188.4,94.4 L189.0,89.2 L184.1,86.4 L171.4,87.9 L164.2,79.8 L164.1,69.0 L174.7,53.6 L188.5,51.8 L189.3,55.8 L197.5,59.7 L199.5,56.9 L210.8,59.0 L212.4,52.6 L204.7,52.6 L203.1,49.4 L216.4,46.8 L211.6,43.2 L213.3,41.0 L209.3,44.1 L206.2,41.7 L204.1,46.1 L205.3,47.7 L199.9,48.6 L201.4,51.4 L200.1,52.9 L197.1,47.0 L191.2,42.6 L196.3,48.7 L194.3,51.1 L187.7,44.1 L182.7,45.5 L178.1,52.6 L172.1,52.4 L171.8,45.6 L178.8,44.4 L176.1,39.4 L186.6,34.2 L186.8,30.6 L188.4,29.9 L188.9,33.8 L196.0,33.3 L197.2,30.2 L199.3,30.6 L198.3,28.4 L202.8,27.5 L196.6,26.9 L199.1,22.5 L196.6,21.9 L193.6,24.8 L194.7,27.5 L192.8,31.6 L190.4,32.3 L188.2,28.1 L184.5,29.1 L184.5,25.0 L197.5,16.9 L210.3,20.3 L204.6,21.1 L208.1,23.8 L212.8,21.6 L211.7,19.2 L214.3,21.0 L223.6,18.0 L230.1,19.7 L227.5,16.9 L230.9,15.4 L233.9,21.5 L235.1,20.0 L231.9,16.5 L232.3,15.3 L237.6,16.2 L235.9,14.5 L249.4,11.0 L257.5,12.7 L255.5,14.0 L268.2,14.6 L273.7,17.1 L278.4,15.3 L309.2,18.5 Z\" class=\"map-land\" /><path d=\"M223.0,47.5 L223.8,51.6 L228.0,52.3 L226.4,48.9 L228.0,47.8 L223.4,43.9 L225.2,41.4 L220.3,43.9 L223.0,47.5 Z\" class=\"map-land\" /><path d=\"M221.1,17.2 L216.4,16.0 L218.0,13.3 L226.4,12.0 L220.3,13.9 L218.9,15.7 L221.1,17.2 Z\" class=\"map-land\" /><path d=\"M245.5,10.1 L238.7,8.9 L241.0,8.3 L245.5,10.1 Z\" class=\"map-land\" /></g><g data-continent=\"Oceania\"><path d=\"M307.7,138.5 L310.2,138.6 L308.5,141.2 L307.7,138.5 Z\" class=\"map-land\" /><path d=\"M331.9,138.6 L329.9,141.9 L322.5,144.5 L331.9,138.6 Z\" class=\"map-land\" /><path d=\"M336.4,133.3 L338.9,135.1 L333.2,139.5 L335.5,131.6 L336.4,133.3 Z\" class=\"map-land\" /><path d=\"M316.0,108.5 L321.6,122.1 L313.7,134.7 L305.0,135.4 L302.9,132.4 L304.9,129.8 L302.3,132.0 L299.6,128.2 L283.7,131.2 L286.6,117.3 L293.4,115.1 L299.0,109.0 L302.6,109.8 L305.8,105.6 L309.6,106.4 L308.1,109.9 L312.0,112.8 L315.4,105.1 L316.0,108.5 Z\" class=\"map-land\" /></g>";
  var GRATICULE_SVG = "<path d=\"M68.6,7.0 L74.8,7.0 L81.0,7.0 L87.1,7.0 L93.3,7.0 L99.5,7.0 L105.7,7.0 L111.9,7.0 L118.1,7.0 L124.3,7.0 L130.5,7.0 L136.7,7.0 L142.9,7.0 L149.0,7.0 L155.2,7.0 L161.4,7.0 L167.6,7.0 L173.8,7.0 L180.0,7.0 L186.2,7.0 L192.4,7.0 L198.6,7.0 L204.8,7.0 L211.0,7.0 L217.1,7.0 L223.3,7.0 L229.5,7.0 L235.7,7.0 L241.9,7.0 L248.1,7.0 L254.3,7.0 L260.5,7.0 L266.7,7.0 L272.9,7.0 L279.0,7.0 L285.2,7.0 L291.4,7.0 L296.3,9.2 L302.0,12.5 L307.1,16.0 L311.9,19.8 L316.5,23.6 L320.9,27.6 L325.0,31.7 L328.9,35.9 L332.5,40.1 L335.7,44.5 L338.7,48.9 L341.3,53.3 L343.6,57.8 L345.6,62.2 L347.3,66.7 L348.8,71.1 L350.0,75.6 L350.9,80.0 L351.5,84.4 L351.9,88.8 L352.0,93.3 L351.9,97.7 L351.5,102.1 L350.9,106.5 L350.0,111.0 L348.8,115.4 L347.3,119.9 L345.6,124.3 L343.6,128.8 L341.3,133.2 L338.7,137.6 L335.7,142.0 L332.5,146.4 L328.9,150.7 L325.0,154.9 L325.0,154.9 L325.0,154.9 L316.9,154.9 L308.9,154.9 L300.8,154.9 L292.8,154.9 L284.7,154.9 L276.7,154.9 L268.6,154.9 L260.6,154.9 L252.5,154.9 L244.4,154.9 L236.4,154.9 L228.3,154.9 L220.3,154.9 L212.2,154.9 L204.2,154.9 L196.1,154.9 L188.1,154.9 L180.0,154.9 L171.9,154.9 L163.9,154.9 L155.8,154.9 L147.8,154.9 L139.7,154.9 L131.7,154.9 L123.6,154.9 L115.6,154.9 L107.5,154.9 L99.4,154.9 L91.4,154.9 L83.3,154.9 L75.3,154.9 L67.2,154.9 L59.2,154.9 L51.1,154.9 L43.1,154.9 L35.0,154.9 L31.1,150.7 L27.5,146.4 L24.3,142.0 L21.3,137.6 L18.7,133.2 L16.4,128.8 L14.4,124.3 L12.7,119.9 L11.2,115.4 L10.0,111.0 L9.1,106.5 L8.5,102.1 L8.1,97.7 L8.0,93.3 L8.1,88.8 L8.5,84.4 L9.1,80.0 L10.0,75.6 L11.2,71.1 L12.7,66.7 L14.4,62.2 L16.4,57.8 L18.7,53.3 L21.3,48.9 L24.3,44.5 L27.5,40.1 L31.1,35.9 L35.0,31.7 L39.1,27.6 L43.5,23.6 L48.1,19.8 L52.9,16.0 L58.0,12.5 L63.7,9.2 Z\" class=\"map-ocean-globe\" /><g class=\"map-graticule\" aria-hidden=\"true\"><path d=\"M59.2,154.9 L53.7,147.5 L49.0,139.8 L45.1,132.1 L42.0,124.3 L39.6,116.5 L38.0,108.8 L37.0,101.0 L36.7,93.3 L37.0,85.5 L38.0,77.8 L39.6,70.0 L42.0,62.2 L45.1,54.4 L49.0,46.7 L53.7,39.1 L59.2,31.7 L65.4,24.6 L72.1,17.9 L79.5,11.6 L87.1,7.0\" /><path d=\"M83.3,154.9 L78.9,147.5 L75.2,139.8 L72.1,132.1 L69.6,124.3 L67.7,116.5 L66.4,108.8 L65.6,101.0 L65.3,93.3 L65.6,85.5 L66.4,77.8 L67.7,70.0 L69.6,62.2 L72.1,54.4 L75.2,46.7 L78.9,39.1 L83.3,31.7 L88.3,24.6 L93.7,17.9 L99.6,11.6 L105.7,7.0\" /><path d=\"M107.5,154.9 L104.2,147.5 L101.4,139.8 L99.1,132.1 L97.2,124.3 L95.8,116.5 L94.8,108.8 L94.2,101.0 L94.0,93.3 L94.2,85.5 L94.8,77.8 L95.8,70.0 L97.2,62.2 L99.1,54.4 L101.4,46.7 L104.2,39.1 L107.5,31.7 L111.2,24.6 L115.3,17.9 L119.7,11.6 L124.3,7.0\" /><path d=\"M131.7,154.9 L129.5,147.5 L127.6,139.8 L126.0,132.1 L124.8,124.3 L123.9,116.5 L123.2,108.8 L122.8,101.0 L122.7,93.3 L122.8,85.5 L123.2,77.8 L123.9,70.0 L124.8,62.2 L126.0,54.4 L127.6,46.7 L129.5,39.1 L131.7,31.7 L134.1,24.6 L136.8,17.9 L139.8,11.6 L142.9,7.0\" /><path d=\"M155.8,154.9 L154.7,147.5 L153.8,139.8 L153.0,132.1 L152.4,124.3 L151.9,116.5 L151.6,108.8 L151.4,101.0 L151.3,93.3 L151.4,85.5 L151.6,77.8 L151.9,70.0 L152.4,62.2 L153.0,54.4 L153.8,46.7 L154.7,39.1 L155.8,31.7 L157.1,24.6 L158.4,17.9 L159.9,11.6 L161.4,7.0\" /><path d=\"M180.0,154.9 L180.0,147.5 L180.0,139.8 L180.0,132.1 L180.0,124.3 L180.0,116.5 L180.0,108.8 L180.0,101.0 L180.0,93.3 L180.0,85.5 L180.0,77.8 L180.0,70.0 L180.0,62.2 L180.0,54.4 L180.0,46.7 L180.0,39.1 L180.0,31.7 L180.0,24.6 L180.0,17.9 L180.0,11.6 L180.0,7.0\" /><path d=\"M204.2,154.9 L205.3,147.5 L206.2,139.8 L207.0,132.1 L207.6,124.3 L208.1,116.5 L208.4,108.8 L208.6,101.0 L208.7,93.3 L208.6,85.5 L208.4,77.8 L208.1,70.0 L207.6,62.2 L207.0,54.4 L206.2,46.7 L205.3,39.1 L204.2,31.7 L202.9,24.6 L201.6,17.9 L200.1,11.6 L198.6,7.0\" /><path d=\"M228.3,154.9 L230.5,147.5 L232.4,139.8 L234.0,132.1 L235.2,124.3 L236.1,116.5 L236.8,108.8 L237.2,101.0 L237.3,93.3 L237.2,85.5 L236.8,77.8 L236.1,70.0 L235.2,62.2 L234.0,54.4 L232.4,46.7 L230.5,39.1 L228.3,31.7 L225.9,24.6 L223.2,17.9 L220.2,11.6 L217.1,7.0\" /><path d=\"M252.5,154.9 L255.8,147.5 L258.6,139.8 L260.9,132.1 L262.8,124.3 L264.2,116.5 L265.2,108.8 L265.8,101.0 L266.0,93.3 L265.8,85.5 L265.2,77.8 L264.2,70.0 L262.8,62.2 L260.9,54.4 L258.6,46.7 L255.8,39.1 L252.5,31.7 L248.8,24.6 L244.7,17.9 L240.3,11.6 L235.7,7.0\" /><path d=\"M276.7,154.9 L281.1,147.5 L284.8,139.8 L287.9,132.1 L290.4,124.3 L292.3,116.5 L293.6,108.8 L294.4,101.0 L294.7,93.3 L294.4,85.5 L293.6,77.8 L292.3,70.0 L290.4,62.2 L287.9,54.4 L284.8,46.7 L281.1,39.1 L276.7,31.7 L271.7,24.6 L266.3,17.9 L260.4,11.6 L254.3,7.0\" /><path d=\"M300.8,154.9 L306.3,147.5 L311.0,139.8 L314.9,132.1 L318.0,124.3 L320.4,116.5 L322.0,108.8 L323.0,101.0 L323.3,93.3 L323.0,85.5 L322.0,77.8 L320.4,70.0 L318.0,62.2 L314.9,54.4 L311.0,46.7 L306.3,39.1 L300.8,31.7 L294.6,24.6 L287.9,17.9 L280.5,11.6 L272.9,7.0\" /><path d=\"M15.4,126.5 L26.3,126.5 L37.3,126.5 L48.3,126.5 L59.3,126.5 L70.2,126.5 L81.2,126.5 L92.2,126.5 L103.2,126.5 L114.1,126.5 L125.1,126.5 L136.1,126.5 L147.1,126.5 L158.0,126.5 L169.0,126.5 L180.0,126.5 L191.0,126.5 L202.0,126.5 L212.9,126.5 L223.9,126.5 L234.9,126.5 L245.9,126.5 L256.8,126.5 L267.8,126.5 L278.8,126.5 L289.8,126.5 L300.7,126.5 L311.7,126.5 L322.7,126.5 L333.7,126.5 L344.6,126.5\" /><path d=\"M8.0,93.3 L19.5,93.3 L30.9,93.3 L42.4,93.3 L53.9,93.3 L65.3,93.3 L76.8,93.3 L88.3,93.3 L99.7,93.3 L111.2,93.3 L122.7,93.3 L134.1,93.3 L145.6,93.3 L157.1,93.3 L168.5,93.3 L180.0,93.3 L191.5,93.3 L202.9,93.3 L214.4,93.3 L225.9,93.3 L237.3,93.3 L248.8,93.3 L260.3,93.3 L271.7,93.3 L283.2,93.3 L294.7,93.3 L306.1,93.3 L317.6,93.3 L329.1,93.3 L340.5,93.3 L352.0,93.3\" class=\"map-equator\" /><path d=\"M15.4,60.0 L26.3,60.0 L37.3,60.0 L48.3,60.0 L59.3,60.0 L70.2,60.0 L81.2,60.0 L92.2,60.0 L103.2,60.0 L114.1,60.0 L125.1,60.0 L136.1,60.0 L147.1,60.0 L158.0,60.0 L169.0,60.0 L180.0,60.0 L191.0,60.0 L202.0,60.0 L212.9,60.0 L223.9,60.0 L234.9,60.0 L245.9,60.0 L256.8,60.0 L267.8,60.0 L278.8,60.0 L289.8,60.0 L300.7,60.0 L311.7,60.0 L322.7,60.0 L333.7,60.0 L344.6,60.0\" /><path d=\"M39.1,27.6 L48.5,27.6 L57.9,27.6 L67.3,27.6 L76.7,27.6 L86.1,27.6 L95.5,27.6 L104.9,27.6 L114.3,27.6 L123.7,27.6 L133.0,27.6 L142.4,27.6 L151.8,27.6 L161.2,27.6 L170.6,27.6 L180.0,27.6 L189.4,27.6 L198.8,27.6 L208.2,27.6 L217.6,27.6 L227.0,27.6 L236.3,27.6 L245.7,27.6 L255.1,27.6 L264.5,27.6 L273.9,27.6 L283.3,27.6 L292.7,27.6 L302.1,27.6 L311.5,27.6 L320.9,27.6\" /></g>";

  function getAirportContinent(lat, lon) {
    if (lat < -60) return 'Antarctica';
    if (lat >= 7 && lat <= 84 && lon >= -168 && lon <= -52) return 'North America';
    if (lat >= -56 && lat <= 12 && lon >= -81 && lon <= -34) return 'South America';
    if (lat >= 36 && lat <= 71 && lon >= -11 && lon <= 40) return 'Europe';
    if (lat >= -35 && lat <= 37 && lon >= -18 && lon <= 52) return 'Africa';
    if (lat >= -10 && lat <= 77 && ((lon >= 40 && lon <= 180) || (lon >= -180 && lon <= -168))) return 'Asia';
    if (lat >= -50 && lat <= 0 && ((lon >= 110 && lon <= 180) || (lon >= -180 && lon <= -150))) return 'Oceania';
    return 'Asia';
  }

  function projectCoords(lat, lon) {
    var clampedLat = Math.max(-56, Math.min(83, lat));
    var clampedLon = Math.max(-180, Math.min(180, lon));
    var phi = clampedLat * Math.PI / 180;
    var lam = clampedLon * Math.PI / 180;
    var phi2 = phi * phi;
    var phi4 = phi2 * phi2;
    var rx = lam * (0.870700 - 0.131979 * phi2 - 0.013791 * phi4 + 0.003971 * phi4 * phi4 * phi2 - 0.001529 * phi4 * phi4 * phi4);
    var ry = phi * (1.007226 + 0.015085 * phi2 - 0.044475 * phi4 * phi2 + 0.028874 * phi4 * phi4 - 0.005916 * phi4 * phi4 * phi2);
    return {
      x: 180 + rx * NE_SCALE,
      y: NE_TOP_PAD + (NE_Y_TOP - ry) * NE_SCALE
    };
  }

  function getPinTier(count) {
    if (count >= 10) return { outerR: 11.5, innerR: 5.5, tier: 'xl' };
    if (count >= 5) return { outerR: 8.5, innerR: 4.2, tier: 'lg' };
    if (count >= 2) return { outerR: 6.2, innerR: 3.1, tier: 'md' };
    return { outerR: 4.2, innerR: 2.3, tier: 'sm' };
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clampBox(box) {
    var aspect = MAP_W / MAP_H;
    var w = Math.max(MIN_VIEWBOX_WIDTH, Math.min(MAP_W, box[2]));
    var h = w / aspect;
    if (h > MAP_H) {
      h = MAP_H;
      w = h * aspect;
    }
    var x = Math.max(0, Math.min(MAP_W - w, box[0]));
    var y = Math.max(0, Math.min(MAP_H - h, box[1]));
    return [x, y, w, h];
  }

  function groupDotsByCity(dots) {
    var groups = {};
    var order = [];
    (dots || []).forEach(function (dot) {
      var lat = parseFloat(dot.lat);
      var lon = parseFloat(dot.lon);
      if (isNaN(lat) || isNaN(lon)) return;
      var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(dot.destinationCode || dot.destination);
      var key = cityObj ? cityObj.code : (lat.toFixed(2) + ',' + lon.toFixed(2));
      if (!groups[key]) {
        groups[key] = {
          key: key,
          code: cityObj ? cityObj.code : (dot.destinationCode || String(dot.destination || '').slice(0, 3).toUpperCase()),
          cityEn: cityObj ? cityObj.city : String(dot.destination || '').split(',')[0].trim(),
          cityZh: cityObj ? cityObj.zhCity : String(dot.destination || '').split(',')[0].trim(),
          region: cityObj ? cityObj.region : '',
          lat: cityObj ? cityObj.lat : lat,
          lon: cityObj ? cityObj.lon : lon,
          continent: getAirportContinent(cityObj ? cityObj.lat : lat, cityObj ? cityObj.lon : lon),
          dots: []
        };
        order.push(key);
      }
      groups[key].dots.push(dot);
    });
    return order.map(function (k) {
      var g = groups[k];
      g.count = g.dots.length;
      return g;
    });
  }

  function buildRouteArcPath(fromPt, toPt) {
    var dx = toPt.x - fromPt.x;
    var dy = toPt.y - fromPt.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 4) return '';
    var mx = (fromPt.x + toPt.x) / 2;
    var my = (fromPt.y + toPt.y) / 2;
    var lift = Math.min(28, dist * 0.22);
    var cx = mx;
    var cy = Math.max(5, my - lift);
    return 'M' + fromPt.x.toFixed(1) + ',' + fromPt.y.toFixed(1) + ' Q' + cx.toFixed(1) + ',' + cy.toFixed(1) + ' ' + toPt.x.toFixed(1) + ',' + toPt.y.toFixed(1);
  }

  function createMapController(containerEl, options) {
    var onSelectCity = (options && options.onSelectCity) || function () {};
    var currentBox = FULL_WORLD_BOX.slice();
    var focusedContinent = null;
    var animRaf = null;
    var animToken = 0;
    var svgEl = null;
    var currentGroups = [];
    var activeCityKey = null;
    var isDragging = false;
    var dragStart = null;
    var pinchStartDist = null;
    var pinchStartBox = null;

    function stopAnim() {
      animToken++;
      if (animRaf !== null) {
        cancelAnimationFrame(animRaf);
        animRaf = null;
      }
    }

    function applyViewBox(box) {
      currentBox = clampBox(box);
      if (svgEl) {
        svgEl.setAttribute('viewBox', currentBox.map(function (n) { return n.toFixed(2); }).join(' '));
        updatePinScaling();
      }
    }

    function animateToBox(targetBox) {
      stopAnim();
      var from = currentBox.slice();
      var to = clampBox(targetBox);
      var myToken = ++animToken;
      var duration = 360;
      var start = performance.now();

      function tick(now) {
        if (myToken !== animToken) return;
        var t = Math.min(1, (now - start) / duration);
        var e = 1 - Math.pow(1 - t, 3);
        var next = [
          from[0] + (to[0] - from[0]) * e,
          from[1] + (to[1] - from[1]) * e,
          from[2] + (to[2] - from[2]) * e,
          from[3] + (to[3] - from[3]) * e
        ];
        applyViewBox(next);
        if (t < 1) {
          animRaf = requestAnimationFrame(tick);
        } else {
          animRaf = null;
        }
      }
      animRaf = requestAnimationFrame(tick);
    }

    function updatePinScaling() {
      if (!svgEl) return;
      var scale = currentBox[2] / MAP_W;
      var pins = svgEl.querySelectorAll('.map-pin-group');
      pins.forEach(function (g) {
        var baseOuter = parseFloat(g.getAttribute('data-outer-r')) || 4.2;
        var baseInner = parseFloat(g.getAttribute('data-inner-r')) || 2.3;
        var outer = g.querySelector('.map-pin-outer');
        var inner = g.querySelector('.map-pin-inner');
        var hit = g.querySelector('.map-pin-hit');
        var label = g.querySelector('.map-label');
        var factor = Math.max(0.4, Math.min(1.05, Math.pow(scale, 0.72)));
        if (outer) outer.setAttribute('r', (baseOuter * factor).toFixed(2));
        if (inner) {
          inner.setAttribute('r', (baseInner * factor).toFixed(2));
          inner.setAttribute('stroke-width', (0.75 * factor).toFixed(2));
        }
        if (hit) hit.setAttribute('r', Math.max(8 * factor, baseOuter * factor + 3).toFixed(2));
        if (label) {
          label.setAttribute('font-size', (3.7 * factor).toFixed(2));
          label.setAttribute('dy', (-(baseOuter * factor + 2.2)).toFixed(2));
        }
      });
    }

    function render(dots) {
      if (!containerEl) return false;
      try {
        currentGroups = groupDotsByCity(dots);
        var arcsHtml = '';
        var pinsHtml = '';
        var originMarkersHtml = '';
        var drawnArcs = {};
        var destKeySet = {};
        currentGroups.forEach(function (g) { destKeySet[g.key] = true; });
        var drawnOriginDots = {};

        currentGroups.forEach(function (g) {
          var pt = projectCoords(g.lat, g.lon);
          var tier = getPinTier(g.count);
          var activeClass = activeCityKey === g.key ? ' is-active' : '';
          var showLabel = g.count >= 2 || currentGroups.length <= 14;
          (g.dots || []).forEach(function (dot) {
            var rawOrigin = String((dot && (dot.originCode || dot.origin)) || '').trim();
            if (!rawOrigin) return;
            var origObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(rawOrigin);
            var oLat = origObj ? origObj.lat : parseFloat(dot.originLat);
            var oLon = origObj ? origObj.lon : parseFloat(dot.originLon);
            if (isNaN(oLat) || isNaN(oLon)) return;
            var oKey = origObj ? origObj.code : (oLat.toFixed(2) + ',' + oLon.toFixed(2));
            if (oKey === g.key) return;
            var oPt = projectCoords(oLat, oLon);
            var arcKey = oKey + '->' + g.key;
            if (!drawnArcs[arcKey]) {
              drawnArcs[arcKey] = true;
              var arcD = buildRouteArcPath(oPt, pt);
              if (arcD) {
                arcsHtml += '<path d="' + arcD + '" class="map-route-arc" />';
              }
            }
            if (!destKeySet[oKey] && !drawnOriginDots[oKey]) {
              drawnOriginDots[oKey] = true;
              originMarkersHtml +=
                '<g class="map-home-marker" aria-hidden="true">' +
                  '<circle cx="' + oPt.x.toFixed(2) + '" cy="' + oPt.y.toFixed(2) + '" r="2.2" class="map-home-ring" />' +
                  '<circle cx="' + oPt.x.toFixed(2) + '" cy="' + oPt.y.toFixed(2) + '" r="0.95" class="map-home-dot" />' +
                '</g>';
            }
          });
          pinsHtml +=
            '<g class="map-pin-group' + activeClass + '" data-city-key="' + escapeXml(g.key) + '"' +
            ' data-outer-r="' + tier.outerR + '" data-inner-r="' + tier.innerR + '" tabindex="0" role="button"' +
            ' aria-label="' + escapeXml(g.cityEn + ' (' + g.count + ')') + '">' +
              '<circle class="map-pin-hit" cx="' + pt.x.toFixed(2) + '" cy="' + pt.y.toFixed(2) + '" r="8" fill="transparent" />' +
              '<circle class="map-pin-outer tier-' + tier.tier + '" cx="' + pt.x.toFixed(2) + '" cy="' + pt.y.toFixed(2) + '" r="' + tier.outerR + '" />' +
              '<circle class="map-pin-inner" cx="' + pt.x.toFixed(2) + '" cy="' + pt.y.toFixed(2) + '" r="' + tier.innerR + '" filter="url(#pinShadow)" />' +
              (showLabel
                ? '<text class="map-label" x="' + pt.x.toFixed(2) + '" y="' + pt.y.toFixed(2) + '" text-anchor="middle" font-size="3.7" font-weight="500">' + escapeXml(g.code) + '</text>'
                : '') +
            '</g>';
        });

        var hkgHomeMarker = originMarkersHtml;

        var svgMarkup =
          '<svg class="world-map-svg" viewBox="' + currentBox.map(function (n) { return n.toFixed(2); }).join(' ') + '"' +
          ' preserveAspectRatio="xMidYMid meet" role="img" aria-label="World map of travel stories">' +
            '<defs>' +
              '<linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0%" stop-color="#EBF2F7" />' +
                '<stop offset="100%" stop-color="#F5F8FB" />' +
              '</linearGradient>' +
              '<filter id="pinShadow" x="-50%" y="-50%" width="200%" height="200%">' +
                '<feDropShadow dx="0" dy="0.45" stdDeviation="0.55" flood-color="#191F28" flood-opacity="0.22" />' +
              '</filter>' +
            '</defs>' +
            '<rect x="0" y="0" width="' + MAP_W + '" height="' + MAP_H + '" class="map-canvas-bg" />' +
            GRATICULE_SVG +
            '<g class="map-continents">' + WORLD_LAND_GROUPS + '</g>' +
            '<g class="map-routes" aria-hidden="true">' + arcsHtml + '</g>' +
            hkgHomeMarker +
            '<g class="map-pins">' + pinsHtml + '</g>' +
          '</svg>';

        containerEl.innerHTML = svgMarkup;
        svgEl = containerEl.querySelector('svg');
        attachInteractionHandlers();
        updatePinScaling();
        return true;
      } catch (err) {
        return false;
      }
    }

    function attachInteractionHandlers() {
      if (!svgEl) return;

      svgEl.addEventListener('click', function (e) {
        var pin = e.target.closest('.map-pin-group');
        if (!pin) return;
        var key = pin.getAttribute('data-city-key');
        var found = null;
        for (var i = 0; i < currentGroups.length; i++) {
          if (currentGroups[i].key === key) {
            found = currentGroups[i];
            break;
          }
        }
        if (found) {
          activeCityKey = found.key;
          svgEl.querySelectorAll('.map-pin-group').forEach(function (el) {
            el.classList.toggle('is-active', el.getAttribute('data-city-key') === activeCityKey);
          });
          onSelectCity(found);
        }
      });

      svgEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          var pin = e.target.closest('.map-pin-group');
          if (pin) {
            e.preventDefault();
            pin.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          }
        }
      });

      svgEl.addEventListener('wheel', function (e) {
        if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return;
        e.preventDefault();
        stopAnim();
        var rect = svgEl.getBoundingClientRect();
        var mx = (e.clientX - rect.left) / rect.width;
        var my = (e.clientY - rect.top) / rect.height;
        var factor = e.deltaY > 0 ? 1.18 : 0.85;
        zoomAtPoint(factor, mx, my);
      }, { passive: false });

      svgEl.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.map-pin-group')) return;
        if (currentBox[2] >= MAP_W - 1) return;
        isDragging = true;
        dragStart = { x: e.clientX, y: e.clientY, box: currentBox.slice() };
        try { svgEl.setPointerCapture(e.pointerId); } catch (err) {}
      });

      svgEl.addEventListener('pointermove', function (e) {
        if (!isDragging || !dragStart) return;
        var rect = svgEl.getBoundingClientRect();
        var dx = ((e.clientX - dragStart.x) / rect.width) * dragStart.box[2];
        var dy = ((e.clientY - dragStart.y) / rect.height) * dragStart.box[3];
        applyViewBox([
          dragStart.box[0] - dx,
          dragStart.box[1] - dy,
          dragStart.box[2],
          dragStart.box[3]
        ]);
      });

      function endDrag() {
        isDragging = false;
        dragStart = null;
      }
      svgEl.addEventListener('pointerup', endDrag);
      svgEl.addEventListener('pointercancel', endDrag);

      svgEl.addEventListener('touchstart', function (e) {
        if (e.touches.length === 2) {
          stopAnim();
          var dx = e.touches[0].clientX - e.touches[1].clientX;
          var dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchStartDist = Math.sqrt(dx * dx + dy * dy);
          pinchStartBox = currentBox.slice();
        }
      }, { passive: true });

      svgEl.addEventListener('touchmove', function (e) {
        if (e.touches.length === 2 && pinchStartDist && pinchStartBox) {
          e.preventDefault();
          var dx = e.touches[0].clientX - e.touches[1].clientX;
          var dy = e.touches[0].clientY - e.touches[1].clientY;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 10) return;
          var ratio = pinchStartDist / dist;
          var newW = Math.max(MIN_VIEWBOX_WIDTH, Math.min(MAP_W, pinchStartBox[2] * ratio));
          var newH = newW / (MAP_W / MAP_H);
          var cx = pinchStartBox[0] + pinchStartBox[2] / 2;
          var cy = pinchStartBox[1] + pinchStartBox[3] / 2;
          applyViewBox([cx - newW / 2, cy - newH / 2, newW, newH]);
        }
      }, { passive: false });

      svgEl.addEventListener('touchend', function () {
        pinchStartDist = null;
        pinchStartBox = null;
      });
    }

    function zoomAtPoint(factor, relX, relY) {
      var newW = Math.max(MIN_VIEWBOX_WIDTH, Math.min(MAP_W, currentBox[2] * factor));
      var newH = newW / (MAP_W / MAP_H);
      var focusX = currentBox[0] + currentBox[2] * relX;
      var focusY = currentBox[1] + currentBox[3] * relY;
      var newX = focusX - newW * relX;
      var newY = focusY - newH * relY;
      applyViewBox([newX, newY, newW, newH]);
    }

    function zoomIn() {
      var newW = Math.max(MIN_VIEWBOX_WIDTH, currentBox[2] * 0.72);
      var newH = newW / (MAP_W / MAP_H);
      var cx = currentBox[0] + currentBox[2] / 2;
      var cy = currentBox[1] + currentBox[3] / 2;
      animateToBox([cx - newW / 2, cy - newH / 2, newW, newH]);
    }

    function zoomOut() {
      var newW = Math.min(MAP_W, currentBox[2] / 0.72);
      var newH = newW / (MAP_W / MAP_H);
      var cx = currentBox[0] + currentBox[2] / 2;
      var cy = currentBox[1] + currentBox[3] / 2;
      animateToBox([cx - newW / 2, cy - newH / 2, newW, newH]);
    }

    function reset() {
      focusedContinent = null;
      animateToBox(FULL_WORLD_BOX);
    }

    function zoomToContinent(name) {
      if (!name || name === 'World') {
        reset();
        return;
      }
      var box = CONTINENT_ZOOM_BOXES[name];
      if (!box) {
        reset();
        return;
      }
      focusedContinent = name;
      animateToBox(box);
    }

    function setActiveCityKey(key) {
      activeCityKey = key || null;
      if (!svgEl) return;
      svgEl.querySelectorAll('.map-pin-group').forEach(function (el) {
        el.classList.toggle('is-active', el.getAttribute('data-city-key') === activeCityKey);
      });
    }

    function getGroups() {
      return currentGroups.slice();
    }

    return {
      render: render,
      zoomIn: zoomIn,
      zoomOut: zoomOut,
      reset: reset,
      zoomToContinent: zoomToContinent,
      setActiveCityKey: setActiveCityKey,
      getGroups: getGroups,
      getFocusedContinent: function () { return focusedContinent; }
    };
  }

  global.ACHK_MAP = {
    createMapController: createMapController,
    projectCoords: projectCoords,
    getAirportContinent: getAirportContinent,
    WORLD_LAND_GROUPS: WORLD_LAND_GROUPS,
    GRATICULE_SVG: GRATICULE_SVG,
    MAP_W: MAP_W,
    MAP_H: MAP_H
  };
})(window);
