/* Static SVG world map controller */
(function (global) {
  'use strict';

  var FULL_WORLD_BOX = [0, 6, 360, 134];
  var MIN_VIEWBOX_WIDTH = 50;

  var CONTINENT_ZOOM_BOXES = {
    'North America': [2.7, 12.1, 134.6, 71.2],
    'South America': [95.2, 68.5, 54.5, 74.5],
    'Europe': [164.9, 15.3, 59.2, 38.3],
    'Africa': [156.4, 44.6, 81.2, 78.9],
    'Asia': [208.8, 6.8, 151.2, 78.9],
    'Oceania': [284.4, 81.2, 75.6, 54.8]
  };

  var WORLD_LAND_GROUPS = "<g data-continent=\"North America\">\n<path d=\"M114.4,67.8 L112.8,67.6 L114.4,67.8 Z\" class=\"map-land\" />\n<path d=\"M103.1,68.1 L103.1,68.1 Z\" class=\"map-land\" />\n<path d=\"M107.4,66.2 L111.7,67.4 L105.5,67.7 L107.4,66.2 Z\" class=\"map-land\" />\n<path d=\"M24.5,67.0 L24.5,67.0 Z\" class=\"map-land\" />\n<path d=\"M23.9,65.5 L23.9,65.5 Z\" class=\"map-land\" />\n<path d=\"M23.2,65.0 L23.2,65.0 Z\" class=\"map-land\" />\n<path d=\"M22.3,64.9 L22.3,64.9 Z\" class=\"map-land\" />\n<path d=\"M20.7,64.2 L20.7,64.2 Z\" class=\"map-land\" />\n<path d=\"M100.3,63.5 L105.8,65.8 L95.0,64.3 L100.3,63.5 Z\" class=\"map-land\" />\n<path d=\"M102.5,62.6 L101.8,61.2 L102.5,62.6 Z\" class=\"map-land\" />\n<path d=\"M102.2,59.9 L102.2,59.9 Z\" class=\"map-land\" />\n<path d=\"M103.0,59.9 L103.0,59.9 Z\" class=\"map-land\" />\n<path d=\"M116.3,41.0 L118.0,41.1 L116.3,41.0 Z\" class=\"map-land\" />\n<path d=\"M118.2,38.6 L115.5,37.9 L118.2,38.6 Z\" class=\"map-land\" />\n<path d=\"M56.5,39.2 L51.6,37.1 L56.5,39.2 Z\" class=\"map-land\" />\n<path d=\"M123.9,37.1 L126.9,40.9 L120.7,40.0 L123.9,37.1 Z\" class=\"map-land\" />\n<path d=\"M47.3,34.0 L48.8,35.7 L47.3,34.0 Z\" class=\"map-land\" />\n<path d=\"M27.0,31.1 L25.3,30.7 L27.0,31.1 Z\" class=\"map-land\" />\n<path d=\"M14.4,28.4 L12.5,28.1 L14.4,28.4 Z\" class=\"map-land\" />\n<path d=\"M100.7,26.3 L100.7,26.3 Z\" class=\"map-land\" />\n<path d=\"M98.1,25.8 L96.0,26.0 L98.1,25.8 Z\" class=\"map-land\" />\n<path d=\"M94.8,23.0 L99.9,24.8 L92.8,25.0 L94.8,23.0 Z\" class=\"map-land\" />\n<path d=\"M104.1,21.6 L104.1,21.6 Z\" class=\"map-land\" />\n<path d=\"M84.4,19.7 L80.2,19.5 L84.4,19.7 Z\" class=\"map-land\" />\n<path d=\"M0.0,17.5 M360.0,18.1 M0.0,17.5 Z\" class=\"map-land\" />\n<path d=\"M89.5,19.4 L92.7,21.5 L97.4,19.2 L98.7,21.2 L86.8,26.4 L85.3,29.3 L87.7,31.1 L97.7,32.9 L100.1,36.6 L100.2,33.4 L103.5,31.6 L101.9,26.1 L106.2,26.0 L112.3,30.0 L115.4,28.0 L124.3,35.8 L113.6,37.6 L108.9,40.8 L114.9,38.5 L115.5,41.3 L120.2,41.6 L114.6,43.9 L115.6,42.2 L112.9,42.4 L104.1,49.9 L103.6,48.0 L104.3,51.4 L98.7,55.3 L99.6,61.2 L95.9,56.6 L83.4,58.3 L83.7,66.8 L88.0,67.3 L92.9,64.7 L91.1,70.0 L96.6,70.6 L96.2,74.5 L98.6,76.7 L103.2,76.8 L108.2,73.3 L108.3,76.4 L110.1,73.5 L118.1,74.9 L128.7,81.0 L129.6,85.1 L140.0,87.7 L145.3,91.9 L139.1,105.7 L132.4,108.5 L126.2,117.5 L121.6,117.0 L123.2,119.9 L114.9,123.8 L116.5,125.2 L112.7,128.0 L114.0,130.5 L109.0,135.8 L105.1,134.4 L104.4,129.1 L107.3,125.0 L105.7,125.8 L109.8,103.7 L98.7,90.8 L99.1,86.0 L102.9,81.4 L101.8,77.1 L99.1,78.2 L92.5,72.4 L76.5,67.7 L65.2,55.0 L70.6,63.1 L67.8,61.6 L55.6,46.9 L55.3,39.5 L57.4,40.5 L57.2,38.7 L45.9,30.1 L32.9,27.5 L28.3,29.1 L29.4,27.1 L15.2,33.6 L23.0,29.4 L18.0,29.6 L13.9,26.9 L19.2,23.8 L11.9,23.0 L18.3,22.6 L13.2,20.4 L23.4,17.6 L71.1,21.4 L83.9,21.4 L85.8,19.8 L83.5,18.8 L84.8,17.1 L89.5,19.4 Z\" class=\"map-land\" />\n<path d=\"M65.8,15.9 L73.5,16.0 L79.0,18.9 L66.7,20.3 L62.7,18.9 L67.6,18.5 L60.6,17.4 L65.8,15.9 Z\" class=\"map-land\" />\n<path d=\"M75.5,15.7 L73.1,15.6 L75.5,15.7 Z\" class=\"map-land\" />\n<path d=\"M103.7,16.0 L99.1,15.7 L103.7,16.0 Z\" class=\"map-land\" />\n<path d=\"M93.4,15.9 L107.8,17.4 L118.1,21.9 L116.1,23.6 L112.0,22.4 L115.3,25.1 L111.2,24.8 L113.8,26.5 L102.3,24.3 L107.3,21.5 L90.1,17.7 L93.4,15.9 Z\" class=\"map-land\" />\n<path d=\"M79.6,15.3 L83.3,17.3 L77.5,16.5 L79.6,15.3 Z\" class=\"map-land\" />\n<path d=\"M86.8,16.3 L84.0,15.6 L89.5,15.2 L86.8,16.3 Z\" class=\"map-land\" />\n<path d=\"M59.5,17.6 L54.1,17.1 L55.1,14.8 L64.5,15.6 L59.5,17.6 Z\" class=\"map-land\" />\n<path d=\"M86.4,14.2 L83.2,14.2 L86.4,14.2 Z\" class=\"map-land\" />\n<path d=\"M81.5,12.5 L81.8,14.2 L77.5,13.6 L81.5,12.5 Z\" class=\"map-land\" />\n<path d=\"M71.8,13.0 L74.3,13.7 L62.3,14.0 L71.8,13.0 Z\" class=\"map-land\" />\n<path d=\"M85.3,12.2 L100.2,14.2 L82.9,12.5 L85.3,12.2 Z\" class=\"map-land\" />\n<path d=\"M63.8,11.7 L57.1,13.1 L63.8,11.7 Z\" class=\"map-land\" />\n<path d=\"M86.2,11.8 L83.6,11.5 L86.2,11.8 Z\" class=\"map-land\" />\n<path d=\"M69.8,11.6 L66.5,11.6 L69.8,11.6 Z\" class=\"map-land\" />\n<path d=\"M70.3,10.8 L67.5,10.9 L70.3,10.8 Z\" class=\"map-land\" />\n<path d=\"M84.2,11.3 L81.4,10.5 L84.2,11.3 Z\" class=\"map-land\" />\n<path d=\"M79.9,11.0 L74.5,10.1 L79.9,11.0 Z\" class=\"map-land\" />\n<path d=\"M93.0,9.8 L89.2,11.1 L83.3,9.3 L93.0,9.8 Z\" class=\"map-land\" />\n<path d=\"M111.5,6.5 L118.1,7.0 L103.1,10.1 L104.6,10.8 L99.4,13.1 L90.5,12.8 L95.0,11.8 L92.0,11.0 L94.9,10.1 L93.1,9.2 L98.2,9.0 L88.4,7.7 L111.5,6.5 Z\" class=\"map-land\" />\n<path d=\"M152.9,6.1 L159.2,6.9 L148.1,7.4 L167.8,8.2 L160.0,9.3 L162.3,9.3 L160.3,10.6 L161.5,12.3 L158.3,12.6 L160.6,14.8 L155.2,16.7 L158.2,18.3 L153.6,18.7 L157.7,18.8 L140.2,23.2 L136.6,28.2 L128.4,24.9 L126.0,21.5 L129.1,19.0 L125.3,19.3 L128.6,18.4 L124.2,17.3 L121.4,13.7 L106.7,11.3 L117.4,7.8 L152.9,6.1 Z\" class=\"map-land\" />\n</g>\n<g data-continent=\"South America\">\n<path d=\"M112.2,135.9 L114.9,136.7 L105.3,134.9 L112.2,135.9 Z\" class=\"map-land\" />\n<path d=\"M121.5,133.3 L118.8,134.0 L121.5,133.3 Z\" class=\"map-land\" />\n<path d=\"M0.0,100.6 M359.4,100.5 M0.0,100.6 Z\" class=\"map-land\" />\n<path d=\"M119.1,75.5 L119.1,75.5 Z\" class=\"map-land\" />\n</g>\n<g data-continent=\"Europe\">\n<path d=\"M195.5,48.9 L192.4,49.5 L195.5,48.9 Z\" class=\"map-land\" />\n<path d=\"M189.2,46.1 L188.8,48.3 L189.2,46.1 Z\" class=\"map-land\" />\n<path d=\"M189.6,45.2 L189.6,45.2 Z\" class=\"map-land\" />\n<path d=\"M173.2,35.6 L170.0,36.1 L170.3,34.1 L173.3,32.9 L173.2,35.6 Z\" class=\"map-land\" />\n<path d=\"M192.7,32.5 L190.9,32.3 L192.7,32.5 Z\" class=\"map-land\" />\n<path d=\"M177.0,29.6 L181.4,36.6 L174.8,37.8 L177.1,34.0 L173.8,31.4 L177.0,29.6 Z\" class=\"map-land\" />\n<path d=\"M165.5,22.2 L166.4,23.5 L161.3,25.0 L155.7,23.0 L165.5,22.2 Z\" class=\"map-land\" />\n<path d=\"M204.7,11.5 L200.7,11.6 L204.7,11.5 Z\" class=\"map-land\" />\n<path d=\"M198.3,9.7 L201.5,10.4 L195.9,12.5 L190.4,9.8 L198.3,9.7 Z\" class=\"map-land\" />\n<path d=\"M205.4,9.1 L207.4,9.4 L197.4,9.1 L205.4,9.1 Z\" class=\"map-land\" />\n<path d=\"M231.1,8.9 L224.8,8.9 L231.1,8.9 Z\" class=\"map-land\" />\n</g>\n<g data-continent=\"Africa\">\n<path d=\"M230.1,97.8 L227.1,108.6 L224.0,108.6 L224.4,100.3 L229.2,96.4 L230.1,97.8 Z\" class=\"map-land\" />\n<path d=\"M214.6,51.3 L212.3,51.8 L214.6,51.3 Z\" class=\"map-land\" />\n<path d=\"M203.7,51.3 L206.3,51.7 L203.7,51.3 Z\" class=\"map-land\" />\n</g>\n<g data-continent=\"Asia\">\n<path d=\"M340.9,94.3 L340.9,94.3 Z\" class=\"map-land\" />\n<path d=\"M341.7,94.1 L340.6,92.9 L341.7,94.1 Z\" class=\"map-land\" />\n<path d=\"M304.4,94.6 L307.3,92.9 L304.4,94.6 Z\" class=\"map-land\" />\n<path d=\"M297.9,92.6 L297.9,92.6 Z\" class=\"map-land\" />\n<path d=\"M302.9,92.6 L299.9,93.3 L302.9,92.6 Z\" class=\"map-land\" />\n<path d=\"M339.9,92.9 L338.2,92.0 L339.9,92.9 Z\" class=\"map-land\" />\n<path d=\"M337.5,91.9 L337.5,91.9 Z\" class=\"map-land\" />\n<path d=\"M288.6,91.4 L295.7,92.9 L285.4,91.5 L288.6,91.4 Z\" class=\"map-land\" />\n<path d=\"M314.7,90.9 L314.7,90.9 Z\" class=\"map-land\" />\n<path d=\"M335.9,91.4 L334.5,89.9 L335.9,91.4 Z\" class=\"map-land\" />\n<path d=\"M332.0,90.2 L328.3,90.4 L332.0,90.2 Z\" class=\"map-land\" />\n<path d=\"M307.2,88.3 L307.2,88.3 Z\" class=\"map-land\" />\n<path d=\"M310.5,87.9 L307.9,88.2 L310.5,87.9 Z\" class=\"map-land\" />\n<path d=\"M333.1,89.2 L330.7,87.6 L333.1,89.2 Z\" class=\"map-land\" />\n<path d=\"M314.1,86.1 L315.5,88.2 L318.3,86.6 L324.6,88.6 L330.7,95.0 L324.7,92.2 L317.6,92.9 L317.9,90.1 L310.5,85.9 L314.1,86.1 Z\" class=\"map-land\" />\n<path d=\"M305.2,83.7 L300.2,84.8 L303.3,85.6 L301.5,86.8 L303.2,90.0 L301.0,87.5 L299.4,90.1 L300.0,84.5 L305.2,83.7 Z\" class=\"map-land\" />\n<path d=\"M308.7,83.9 L308.1,85.8 L308.7,83.9 Z\" class=\"map-land\" />\n<path d=\"M285.8,90.5 L275.3,79.8 L283.8,84.9 L285.8,90.5 Z\" class=\"map-land\" />\n<path d=\"M297.9,83.3 L296.1,88.8 L290.2,87.8 L289.1,85.4 L296.7,78.5 L299.2,79.9 L297.9,83.3 Z\" class=\"map-land\" />\n<path d=\"M306.4,77.1 L305.4,79.7 L301.9,78.2 L306.4,77.1 Z\" class=\"map-land\" />\n<path d=\"M261.2,79.1 L260.1,75.7 L261.2,79.1 Z\" class=\"map-land\" />\n<path d=\"M304.0,75.3 L302.4,75.8 L304.0,75.3 Z\" class=\"map-land\" />\n<path d=\"M298.5,76.2 L297.2,77.1 L299.5,74.3 L298.5,76.2 Z\" class=\"map-land\" />\n<path d=\"M301.9,73.8 L301.9,73.8 Z\" class=\"map-land\" />\n<path d=\"M305.5,73.5 L304.8,75.4 L305.5,73.5 Z\" class=\"map-land\" />\n<path d=\"M301.5,72.7 L301.5,72.7 Z\" class=\"map-land\" />\n<path d=\"M301.3,67.5 L304.1,73.2 L300.1,70.9 L301.3,67.5 Z\" class=\"map-land\" />\n<path d=\"M290.3,67.4 L288.6,66.7 L290.3,67.4 Z\" class=\"map-land\" />\n<path d=\"M301.2,63.5 L301.5,61.1 L301.2,63.5 Z\" class=\"map-land\" />\n<path d=\"M314.6,52.7 L312.4,53.8 L314.6,52.7 Z\" class=\"map-land\" />\n<path d=\"M321.0,49.9 L315.8,53.4 L311.0,53.0 L310.7,55.7 L309.4,53.6 L315.7,51.4 L321.4,45.9 L321.0,49.9 Z\" class=\"map-land\" />\n<path d=\"M323.9,43.3 L325.5,44.1 L320.0,45.7 L322.0,42.0 L323.9,43.3 Z\" class=\"map-land\" />\n<path d=\"M323.6,37.1 L322.1,41.6 L322.2,33.8 L323.6,37.1 Z\" class=\"map-land\" />\n<path d=\"M8.3,24.8 L11.3,25.2 L8.3,24.8 Z\" class=\"map-land\" />\n<path d=\"M0.0,19.9 L10.1,22.7 L7.0,24.3 L0.1,22.8 M360.0,23.6 L357.4,24.0 L359.2,26.2 L343.5,28.5 L342.1,33.2 L336.8,36.8 L335.9,31.4 L344.5,25.9 L336.7,27.0 L335.0,29.1 L322.2,29.2 L315.1,33.3 L321.4,35.7 L318.2,41.3 L307.5,47.5 L309.1,51.9 L306.5,52.5 L305.3,47.6 L301.1,48.3 L301.6,46.3 L298.0,48.0 L302.4,49.6 L299.2,52.0 L301.7,58.3 L295.9,63.5 L285.9,66.3 L289.3,72.3 L285.2,76.9 L280.1,72.3 L279.2,76.3 L284.2,83.8 L278.3,77.6 L277.2,69.0 L274.2,69.9 L271.4,63.5 L260.3,70.0 L257.5,77.5 L252.6,64.8 L250.5,65.3 L246.4,61.0 L237.4,60.7 L228.0,56.7 L231.8,62.3 L236.4,60.1 L239.8,63.9 L235.3,68.7 L223.5,73.1 L214.9,57.1 L213.9,58.9 L212.4,56.8 L222.7,73.9 L231.0,74.9 L219.2,89.4 L220.8,98.9 L214.8,103.7 L215.5,107.8 L208.2,116.0 L199.6,117.9 L191.8,102.1 L193.7,95.1 L188.8,86.0 L189.4,81.5 L184.3,79.1 L171.0,80.4 L163.4,73.5 L163.0,64.3 L174.1,51.2 L189.5,49.7 L190.3,53.1 L199.1,56.4 L201.5,54.0 L213.8,55.8 L216.2,50.4 L207.6,50.4 L206.2,47.7 L221.7,45.4 L216.7,42.3 L219.1,40.4 L213.9,43.1 L210.7,41.0 L207.7,44.8 L208.8,46.2 L202.6,47.0 L204.0,49.4 L202.5,50.6 L199.5,45.6 L193.1,41.8 L198.5,47.1 L196.1,49.1 L188.9,43.1 L183.1,44.3 L177.9,50.4 L171.1,50.2 L170.6,44.4 L178.6,43.4 L175.4,39.0 L188.1,34.4 L188.5,31.1 L190.6,30.5 L190.9,34.0 L199.7,33.6 L201.6,30.8 L204.1,31.1 L203.3,29.1 L209.1,28.3 L201.3,27.7 L205.4,23.5 L202.2,22.9 L197.8,25.7 L198.8,28.3 L195.9,32.0 L192.9,32.7 L190.4,28.8 L185.7,29.7 L185.9,25.9 L204.5,17.9 L221.1,21.3 L213.2,22.1 L217.0,24.7 L224.0,22.6 L223.5,20.2 L226.3,22.0 L240.6,19.0 L248.5,20.7 L246.7,17.9 L252.6,16.3 L252.4,22.5 L255.1,21.0 L253.1,17.5 L254.7,16.2 L261.5,17.2 L260.5,15.4 L284.4,11.6 L294.1,13.4 L289.4,14.9 L307.0,15.5 L311.3,18.1 L320.5,16.2 L358.6,19.5 M0.0,19.9 Z\" class=\"map-land\" />\n<path d=\"M229.1,46.0 L229.2,49.5 L233.8,50.1 L232.7,47.2 L234.7,46.3 L230.3,42.9 L233.0,40.8 L226.7,42.9 L229.1,46.0 Z\" class=\"map-land\" />\n<path d=\"M0.0,17.5 L2.4,17.7 L0.0,17.5 Z\" class=\"map-land\" />\n<path d=\"M323.6,15.9 L319.9,15.7 L323.6,15.9 Z\" class=\"map-land\" />\n<path d=\"M330.7,14.1 L326.1,14.0 L330.7,14.1 Z\" class=\"map-land\" />\n<path d=\"M325.1,13.6 L317.0,13.9 L325.1,13.6 Z\" class=\"map-land\" />\n<path d=\"M237.5,18.2 L231.5,17.0 L235.6,14.1 L248.9,12.7 L238.5,14.8 L235.4,16.6 L237.5,18.2 Z\" class=\"map-land\" />\n<path d=\"M285.1,11.0 L279.4,11.4 L285.1,11.0 Z\" class=\"map-land\" />\n<path d=\"M279.9,10.5 L271.2,9.1 L275.9,8.3 L279.9,10.5 Z\" class=\"map-land\" />\n</g>\n<g data-continent=\"Oceania\">\n<path d=\"M250.3,131.9 L248.9,130.9 L250.3,131.9 Z\" class=\"map-land\" />\n<path d=\"M325.4,123.5 L328.3,123.6 L327.9,125.8 L325.4,123.5 Z\" class=\"map-land\" />\n<path d=\"M353.0,123.6 L353.1,126.4 L346.7,128.7 L353.0,123.6 Z\" class=\"map-land\" />\n<path d=\"M354.6,119.1 L358.5,120.6 L355.2,124.4 L352.6,117.6 L354.6,119.1 Z\" class=\"map-land\" />\n<path d=\"M347.1,105.9 L344.0,104.0 L347.1,105.9 Z\" class=\"map-land\" />\n<path d=\"M358.4,101.4 L358.4,101.4 Z\" class=\"map-land\" />\n<path d=\"M347.8,100.6 L347.8,100.6 Z\" class=\"map-land\" />\n<path d=\"M347.1,99.1 L347.1,99.1 Z\" class=\"map-land\" />\n<path d=\"M323.6,98.0 L333.1,109.6 L330.0,120.3 L320.6,120.9 L316.8,118.3 L317.8,116.1 L316.0,118.0 L311.3,114.7 L295.0,117.3 L294.1,105.5 L300.9,103.6 L305.7,98.4 L309.6,99.1 L312.4,95.5 L316.5,96.2 L315.5,99.2 L320.2,101.7 L322.5,95.1 L323.6,98.0 Z\" class=\"map-land\" />\n<path d=\"M342.1,94.9 L342.1,94.9 Z\" class=\"map-land\" />\n<path d=\"M300.7,94.7 L299.0,94.0 L300.7,94.7 Z\" class=\"map-land\" />\n</g>\n<g data-continent=\"Antarctica\">\n<path d=\"M120.4,160.6 L113.7,160.8 L120.4,160.6 Z\" class=\"map-land\" />\n<path d=\"M20.8,160.1 L16.3,159.2 L20.8,160.1 Z\" class=\"map-land\" />\n<path d=\"M134.8,158.7 L136.7,160.6 L125.8,161.2 L134.8,158.7 Z\" class=\"map-land\" />\n<path d=\"M58.8,154.4 L61.3,154.4 L58.8,154.4 Z\" class=\"map-land\" />\n<path d=\"M54.4,154.4 L56.0,154.8 L52.7,154.4 L54.4,154.4 Z\" class=\"map-land\" />\n<path d=\"M81.0,152.9 L83.8,153.5 L77.7,152.9 L81.0,152.9 Z\" class=\"map-land\" />\n<path d=\"M111.5,152.0 L105.0,152.7 L109.7,150.1 L111.5,152.0 Z\" class=\"map-land\" />\n<path d=\"M0.0,165.0 L36.9,165.3 L26.4,164.0 L27.1,162.5 L23.2,161.6 L33.6,160.9 L21.6,157.6 L35.1,156.0 L111.1,154.0 L112.7,148.2 L122.2,144.8 L114.3,149.2 L119.2,154.6 L102.8,157.5 L106.3,158.6 L102.0,159.8 L121.8,163.6 L151.4,160.9 L144.2,159.0 L173.1,152.0 L218.6,150.9 L234.5,147.2 L248.9,149.2 L247.9,152.9 L249.9,153.3 L268.0,147.5 L299.8,148.5 L315.1,146.7 L351.2,152.7 L343.6,157.0 L347.0,159.4 L339.8,161.4 L358.3,164.8 M0.0,165.0 Z\" class=\"map-land\" />\n</g>";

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
    return {
      x: ((lon + 180) / 360) * 360,
      y: ((90 - lat) / 180) * 170
    };
  }

  function getPinTier(count) {
    if (count >= 10) return { outerR: 12, innerR: 6, tier: 'xl' };
    if (count >= 5) return { outerR: 9, innerR: 4.5, tier: 'lg' };
    if (count >= 2) return { outerR: 6.5, innerR: 3.2, tier: 'md' };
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
    var aspect = 360 / 134;
    var w = Math.max(MIN_VIEWBOX_WIDTH, Math.min(360, box[2]));
    var h = w / aspect;
    if (h > 134) {
      h = 134;
      w = h * aspect;
    }
    var x = Math.max(0, Math.min(360 - w, box[0]));
    var y = Math.max(0, Math.min(140 - h, Math.max(4, box[1])));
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

    function updatePinRadii(vbWidth) {
      if (!svgEl) return;
      var scale = vbWidth / 360;
      svgEl.querySelectorAll('.map-pin').forEach(function (pin) {
        var baseR = parseFloat(pin.getAttribute('data-base-r'));
        if (!isNaN(baseR)) {
          pin.setAttribute('r', (baseR * scale).toFixed(3));
        }
      });
      svgEl.querySelectorAll('.map-pin-hit').forEach(function (hit) {
        var baseHit = parseFloat(hit.getAttribute('data-base-r'));
        if (!isNaN(baseHit)) {
          hit.setAttribute('r', (baseHit * scale).toFixed(3));
        }
      });
    }

    function hideAllMapLabels() {
      if (!svgEl) return;
      svgEl.querySelectorAll('.map-label').forEach(function (el) {
        el.style.opacity = '0';
      });
    }

    function showFocusedContinentLabels(continent, viewBox) {
      if (!svgEl) return;
      hideAllMapLabels();
      var vx = viewBox[0];
      var vy = viewBox[1];
      var vw = viewBox[2];
      var vh = viewBox[3];
      var scale = vw / 360;
      var fs = 3.5 * Math.max(0.75, scale * 1.15);
      var pad = 1.2 * scale;

      var candidates = Array.prototype.slice.call(svgEl.querySelectorAll('.map-label'))
        .filter(function (el) {
          return !continent || el.getAttribute('data-continent') === continent;
        })
        .sort(function (a, b) {
          var diff = (parseInt(b.getAttribute('data-count'), 10) || 0) - (parseInt(a.getAttribute('data-count'), 10) || 0);
          if (diff !== 0) return diff;
          return (a.getAttribute('data-code') || '').localeCompare(b.getAttribute('data-code') || '');
        });

      var placed = [];
      candidates.forEach(function (el) {
        var px = parseFloat(el.getAttribute('data-px'));
        var py = parseFloat(el.getAttribute('data-py'));
        var labelText = el.textContent || '';
        var lw = labelText.length * fs * 0.58;
        var lh = fs * 1.15;
        var baseOuter = parseFloat(el.getAttribute('data-outer-r')) || 4.2;
        var scaledPinR = baseOuter * scale;
        var gap = scaledPinR + 1.4 * scale;

        var anchor = 'start';
        var tx = px + gap;
        var x1 = tx;
        var x2 = tx + lw;
        if (x2 > vx + vw - pad) {
          anchor = 'end';
          tx = px - gap;
          x1 = tx - lw;
          x2 = tx;
        }
        var y1 = py - lh / 2;
        var y2 = py + lh / 2;

        if (x1 < vx + pad || x2 > vx + vw - pad || y1 < vy + pad || y2 > vy + vh - pad) return;

        var overlaps = placed.some(function (b) {
          return !(x2 + 0.8 * scale < b.x1 || x1 - 0.8 * scale > b.x2 || y2 + 0.6 * scale < b.y1 || y1 - 0.6 * scale > b.y2);
        });
        if (overlaps) return;

        el.setAttribute('font-size', fs.toFixed(2));
        el.setAttribute('x', tx.toFixed(2));
        el.setAttribute('y', py.toFixed(2));
        el.setAttribute('text-anchor', anchor);
        el.style.opacity = '1';
        placed.push({ x1: x1, x2: x2, y1: y1, y2: y2 });
      });
    }

    function applyBoxImmediate(box) {
      currentBox = clampBox(box);
      if (!svgEl) return;
      svgEl.setAttribute('viewBox', currentBox.map(function (n) { return n.toFixed(2); }).join(' '));
      updatePinRadii(currentBox[2]);
      if (currentBox[2] < 320) {
        showFocusedContinentLabels(focusedContinent, currentBox);
      } else {
        hideAllMapLabels();
      }
    }

    function animateViewBox(toBox, durationMs, continentAfter) {
      stopAnim();
      var target = clampBox(toBox);
      var from = currentBox.slice();
      var token = animToken;
      var dur = typeof durationMs === 'number' ? durationMs : 1200;
      var start = performance.now();
      hideAllMapLabels();

      function easeInOut(t) {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      }

      function step(now) {
        if (token !== animToken || !svgEl) return;
        var t = Math.min(1, (now - start) / dur);
        var e = easeInOut(t);
        var box = [
          from[0] + (target[0] - from[0]) * e,
          from[1] + (target[1] - from[1]) * e,
          from[2] + (target[2] - from[2]) * e,
          from[3] + (target[3] - from[3]) * e
        ];
        svgEl.setAttribute('viewBox', box.map(function (n) { return n.toFixed(2); }).join(' '));
        updatePinRadii(box[2]);
        if (t < 1) {
          animRaf = requestAnimationFrame(step);
        } else {
          animRaf = null;
          currentBox = target.slice();
          focusedContinent = continentAfter || null;
          if (currentBox[2] < 320) {
            showFocusedContinentLabels(focusedContinent, currentBox);
          } else {
            hideAllMapLabels();
          }
        }
      }

      animRaf = requestAnimationFrame(step);
    }

    function zoomByFactor(factor) {
      var cx = currentBox[0] + currentBox[2] / 2;
      var cy = currentBox[1] + currentBox[3] / 2;
      var newW = Math.max(MIN_VIEWBOX_WIDTH, Math.min(360, currentBox[2] * factor));
      var newH = newW * (134 / 360);
      var target = clampBox([cx - newW / 2, cy - newH / 2, newW, newH]);
      animateViewBox(target, 420, focusedContinent);
    }

    function zoomToContinent(continentName) {
      if (!continentName || continentName === 'World') {
        focusedContinent = null;
        animateViewBox(FULL_WORLD_BOX, 900, null);
        return;
      }
      var box = CONTINENT_ZOOM_BOXES[continentName];
      if (!box) return;
      var aspect = 360 / 134;
      var bw = Math.max(MIN_VIEWBOX_WIDTH, box[2]);
      var bh = box[3];
      if (bw / bh < aspect) {
        var adjW = bh * aspect;
        var adjX = box[0] - (adjW - bw) / 2;
        animateViewBox([adjX, box[1], adjW, bh], 1200, continentName);
      } else {
        var adjH = bw / aspect;
        var adjY = box[1] - (adjH - bh) / 2;
        animateViewBox([box[0], adjY, bw, adjH], 1200, continentName);
      }
    }

    function bindInteractions() {
      if (!svgEl) return;

      svgEl.addEventListener('click', function (e) {
        var target = e.target.closest('[data-city-key]');
        if (!target) return;
        var key = target.getAttribute('data-city-key');
        var found = null;
        for (var i = 0; i < currentGroups.length; i++) {
          if (currentGroups[i].key === key) {
            found = currentGroups[i];
            break;
          }
        }
        if (found) {
          activeCityKey = found.key;
          highlightActivePin();
          onSelectCity(found);
        }
      });

      svgEl.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var target = e.target.closest('[data-city-key]');
        if (!target) return;
        e.preventDefault();
        target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });

      svgEl.addEventListener('wheel', function (e) {
        if (!e.ctrlKey && currentBox[2] >= 359 && e.deltaY > 0) return;
        e.preventDefault();
        stopAnim();
        var factor = e.deltaY < 0 ? 0.82 : 1.22;
        var rect = svgEl.getBoundingClientRect();
        var rx = (e.clientX - rect.left) / rect.width;
        var ry = (e.clientY - rect.top) / rect.height;
        var newW = Math.max(MIN_VIEWBOX_WIDTH, Math.min(360, currentBox[2] * factor));
        var newH = newW * (134 / 360);
        var newX = currentBox[0] + (currentBox[2] - newW) * rx;
        var newY = currentBox[1] + (currentBox[3] - newH) * ry;
        applyBoxImmediate([newX, newY, newW, newH]);
      }, { passive: false });

      svgEl.addEventListener('pointerdown', function (e) {
        if (e.target.closest('[data-city-key]')) return;
        if (currentBox[2] >= 355) return;
        isDragging = true;
        dragStart = { x: e.clientX, y: e.clientY, box: currentBox.slice() };
        svgEl.setPointerCapture(e.pointerId);
      });

      svgEl.addEventListener('pointermove', function (e) {
        if (!isDragging || !dragStart) return;
        var rect = svgEl.getBoundingClientRect();
        var dx = ((e.clientX - dragStart.x) / rect.width) * dragStart.box[2];
        var dy = ((e.clientY - dragStart.y) / rect.height) * dragStart.box[3];
        applyBoxImmediate([dragStart.box[0] - dx, dragStart.box[1] - dy, dragStart.box[2], dragStart.box[3]]);
      });

      svgEl.addEventListener('pointerup', function () {
        isDragging = false;
        dragStart = null;
      });
      svgEl.addEventListener('pointercancel', function () {
        isDragging = false;
        dragStart = null;
      });

      svgEl.addEventListener('touchstart', function (e) {
        if (e.touches.length === 2) {
          stopAnim();
          var dx = e.touches[0].clientX - e.touches[1].clientX;
          var dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchStartDist = Math.hypot(dx, dy);
          pinchStartBox = currentBox.slice();
        }
      }, { passive: true });

      svgEl.addEventListener('touchmove', function (e) {
        if (e.touches.length === 2 && pinchStartDist && pinchStartBox) {
          e.preventDefault();
          var dx = e.touches[0].clientX - e.touches[1].clientX;
          var dy = e.touches[0].clientY - e.touches[1].clientY;
          var dist = Math.hypot(dx, dy);
          if (dist < 10) return;
          var scale = pinchStartDist / dist;
          var newW = Math.max(MIN_VIEWBOX_WIDTH, Math.min(360, pinchStartBox[2] * scale));
          var newH = newW * (134 / 360);
          var cx = pinchStartBox[0] + pinchStartBox[2] / 2;
          var cy = pinchStartBox[1] + pinchStartBox[3] / 2;
          applyBoxImmediate([cx - newW / 2, cy - newH / 2, newW, newH]);
        }
      }, { passive: false });

      svgEl.addEventListener('touchend', function () {
        pinchStartDist = null;
        pinchStartBox = null;
      });
    }

    function highlightActivePin() {
      if (!svgEl) return;
      svgEl.querySelectorAll('.map-pin-group').forEach(function (g) {
        if (g.getAttribute('data-city-key') === activeCityKey) {
          g.classList.add('is-active');
        } else {
          g.classList.remove('is-active');
        }
      });
    }

    function render(dots) {
      try {
        currentGroups = groupDotsByCity(dots);
        var sortedForDraw = currentGroups.slice().sort(function (a, b) {
          return a.count - b.count;
        });

        var pinsMarkup = sortedForDraw.map(function (g) {
          var pt = projectCoords(g.lat, g.lon);
          var tier = getPinTier(g.count);
          var hitR = Math.max(tier.outerR + 5, 11);
          var labelStr = g.code + ' \u00d7 ' + g.count;
          var activeCls = g.key === activeCityKey ? ' is-active' : '';
          return (
            '<g class="map-pin-group' + activeCls + '" data-city-key="' + escapeXml(g.key) + '" role="button" tabindex="0" aria-label="' + escapeXml(g.cityEn + ' (' + g.count + ')') + '">' +
              '<circle class="map-pin-hit" data-base-r="' + hitR + '" cx="' + pt.x.toFixed(2) + '" cy="' + pt.y.toFixed(2) + '" r="' + hitR + '" fill="transparent" />' +
              '<circle class="map-pin map-pin-outer tier-' + tier.tier + '" data-base-r="' + tier.outerR + '" cx="' + pt.x.toFixed(2) + '" cy="' + pt.y.toFixed(2) + '" r="' + tier.outerR + '" />' +
              '<circle class="map-pin map-pin-inner" data-base-r="' + tier.innerR + '" cx="' + pt.x.toFixed(2) + '" cy="' + pt.y.toFixed(2) + '" r="' + tier.innerR + '" />' +
              '<title>' + escapeXml(labelStr) + '</title>' +
            '</g>'
          );
        }).join('');

        var labelsMarkup = sortedForDraw.map(function (g) {
          var pt = projectCoords(g.lat, g.lon);
          var tier = getPinTier(g.count);
          var labelStr = g.code + ' \u00d7 ' + g.count;
          return (
            '<text class="map-label" data-continent="' + escapeXml(g.continent) + '" data-code="' + escapeXml(g.code) + '" data-count="' + g.count + '" data-outer-r="' + tier.outerR + '" data-px="' + pt.x.toFixed(2) + '" data-py="' + pt.y.toFixed(2) + '" x="' + (pt.x + tier.outerR + 1.5).toFixed(2) + '" y="' + pt.y.toFixed(2) + '" font-size="3.5" font-weight="700" font-family="Inter, sans-serif" dominant-baseline="central" text-anchor="start" style="opacity:0; pointer-events:none;">' + escapeXml(labelStr) + '</text>'
          );
        }).join('');

        containerEl.innerHTML =
          '<svg class="world-map-svg" viewBox="' + currentBox.map(function (n) { return n.toFixed(2); }).join(' ') + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="World map of travel dots">' +
            '<rect class="map-ocean" x="0" y="0" width="360" height="170" rx="8" />' +
            WORLD_LAND_GROUPS +
            pinsMarkup +
            labelsMarkup +
          '</svg>';

        svgEl = containerEl.querySelector('svg');
        if (!svgEl) throw new Error('SVG failed to mount');
        updatePinRadii(currentBox[2]);
        if (currentBox[2] < 320) {
          showFocusedContinentLabels(focusedContinent, currentBox);
        }
        bindInteractions();
        return true;
      } catch (err) {
        return false;
      }
    }

    return {
      render: render,
      zoomIn: function () { zoomByFactor(0.7); },
      zoomOut: function () { zoomByFactor(1.4); },
      reset: function () { zoomToContinent('World'); },
      zoomToContinent: zoomToContinent,
      getGroups: function () { return currentGroups; },
      setActiveCityKey: function (key) {
        activeCityKey = key;
        highlightActivePin();
      }
    };
  }

  global.ACHK_MAP = {
    FULL_WORLD_BOX: FULL_WORLD_BOX,
    CONTINENT_ZOOM_BOXES: CONTINENT_ZOOM_BOXES,
    WORLD_LAND_GROUPS: WORLD_LAND_GROUPS,
    getAirportContinent: getAirportContinent,
    projectCoords: projectCoords,
    groupDotsByCity: groupDotsByCity,
    createMapController: createMapController
  };
})(window);
