// Curb, meter and holiday data. Coordinates are feet in a local grid (see docs/DATA.md).
// Feet east/north of a local origin (NY state plane), same frame for everything
const S={'Willoughby St':'-443,2465 -169,2454 92,2439 352,2426 565,2415 624,2412 799,2403 884,2399 1588,2366 1977,2357','Fleet Pl':'799,2403 810,2971','Myrtle Av':'403,3010 600,2985 810,2971 1264,2950 1742,2926 2447,2890 3000,2864 3275,2850 3831,2822 4399,2803','Ashland Pl':'1527,2937 1588,2366 1677,1607 1754,896','St Edwards St':'1898,2918 1977,2357','Washington Park':'3000,2864 3087,2288 3202,1528','Willoughby Av':'3087,2288 3361,2278 3917,2250 4487,2229','Cumberland St':'3202,1528 3324,725','Carlton Av':'3275,2850 3361,2278 3477,1514 3591,766','Adelphi St':'3550,2836 3637,2264 3752,1500 3858,806','Clermont Av':'3831,2822 3917,2250 4033,1487 4130,847','Vanderbilt Av':'4116,2808 4202,2236 4318,1473 4407,890','Clinton Av':'4399,2803 4487,2229 4602,1467 4683,932','Dekalb Av':'529,1661 908,1640 1432,1616 1868,1595 2377,1570 2930,1543 3477,1514 4033,1487 4602,1467','S Portland Av':'2653,1556 2789,643','S Oxford St':'2930,1543 3058,683','S Elliott Pl':'2377,1570 2519,604','Fort Greene Pl':'2101,1583 2241,640','St Felix St':'1868,1595 1990,768','Rockwell Pl':'1432,1616 1494,1030','Lafayette Av':'2349,582 2519,604 3058,683 3591,766 4130,847 4683,932','Flatbush Av':'403,3010 500,2590 624,2412 724,2144 901,1660 1065,1252 1261,846 1410,574 1575,265 1775,-84','Duffield St':'92,2439 71,1882 66,1770','Bridge St':'-169,2454 -178,2218 -186,2060','Lawrence St':'-443,2465 -471,2117','Fulton St':'66,1770 167,1718 323,1637 714,1432 1225,1170 1754,896 1990,768 2349,582','State St':'-525,1085 76,778 677,471 1221,193 1775,-84','Bond St':'305,1223 190,1000 76,778','Nevins St':'1051,1192 908,917 792,693 677,471','3 Av':'1410,574 1349,444 1221,193','Hoyt St':'-411,1308 -525,1085','Schermerhorn St':'-411,1308 190,1000 792,693 1349,444 1549,315','Livingston St':'-6,1384 305,1223 543,1104 908,917 1341,698','Fleet St':'800,2265 724,2144'};
// street|from|to|side|cleaning days|start|end|curb feet|homes per free space|runs
const RAW=`Willoughby St|Ashland Pl|Fleet Pl|N|4|8.5|10|474|35|1474,2383,1333,2390;1274,2377,1122,2400;1077,2402,878,2412
Willoughby St|Fleet Pl|Flatbush Av|N|4|8.5|10|105|61|762,2401,657,2406
Willoughby St|Ashland Pl|St Edwards St|S|25|8.5|10|303|19|1626,2346,1902,2355
Willoughby St|Ashland Pl|St Edwards St|N|4|8.5|10|84|18|1710,2371,1794,2367
Fleet Pl|Willoughby St|Myrtle Av|E|5|8.5|10|459|51|801,2480,809,2925
Fleet Pl|Willoughby St|Myrtle Av|W|4|8.5|10|263|52|800,2435,801,2476;802,2522,803,2595;805,2686,807,2835
Ashland Pl|Myrtle Av|Willoughby St|W|4|8.5|10|184|21|1541,2794,1561,2611
Ashland Pl|Willoughby St|Myrtle Av|E|5|8.5|10|298|20|1604,2462,1568,2544;1586,2627,1562,2849
Ashland Pl|Fulton St|Dekalb Av|W|4|9.5|11|298|38|1746,963,1728,1045;1724,1169,1698,1410
Myrtle Av|Navy St|Prince St|N|4|8.5|10|526|50|1316,2966,790,2991
Myrtle Av|St Edwards St|Navy St|N|4|8.5|10|152|16|1801,2919,1619,2929
Myrtle Av|Ashland Pl|St Edwards St|S|5|8.5|10|228|17|1583,2911,1788,2920
Myrtle Av|St Edwards St|Washington Park|S|5|11.5|13|602|7|2019,2889,2410,2889;2676,2855,2873,2846
Myrtle Av|N Portland Av|St Edwards St|N|4|11.5|13|370|8|2312,2916,1942,2934
Myrtle Av|Carlton Av|N Portland Av|N|4|11.5|13|353|6.6|2964,2882,2906,2886;2860,2889,2566,2902
St Edwards St|Willoughby St|Myrtle Av|E|5|8.5|10|427|11|1964,2444,1922,2870
St Edwards St|Willoughby St|Myrtle Av|W|4|8.5|10|338|12|1957,2422,1933,2575;1917,2693,1888,2874
Washington Park|Myrtle Av|Dekalb Av|W|4|11.5|13|340|4.9|3003,2836,3054,2500
Washington Park|Myrtle Av|Willoughby Av|E|5|11.5|13|466|4.4|3026,2790,3078,2344
Washington Park|Willoughby Av|Dekalb Av|E|5|11.5|13|682|4.2|3109,2237,3214,1563
Dekalb Av|Washington Park|Ashland Pl|N|4|9.5|11|643|5.4|3088,1552,2991,1535;2937,1538,2791,1567;2635,1575,2236,1594
Dekalb Av|Adelphi St|Carlton Av|S|5|9.5|11|175|4.2|3716,1498,3541,1507
Dekalb Av|Vanderbilt Av|Clermont Av|S|5|9.5|11|137|3.5|4280,1471,4143,1478
St Felix St|Dekalb Av|Fulton St|E|5|9.5|11|612|21|1891,1506,1934,1216;1926,1201,1987,871
Fort Greene Pl|Fulton St|Dekalb Av|E|5|9.5|11|342|8.6|2238,662,2187,1000
Fort Greene Pl|Fulton St|Dekalb Av|W|4|9.5|11|821|11|2215,717,2093,1529
S Elliott Pl|Dekalb Av|Lafayette Av|E|5|9.5|11|764|5.7|2388,1487,2522,717
S Elliott Pl|Dekalb Av|Lafayette Av|W|4|9.5|11|290|5.9|2468,948,2501,646
S Portland Av|Dekalb Av|Lafayette Av|W|4|9.5|11|787|5.7|2644,1497,2762,718
S Portland Av|Lafayette Av|Dekalb Av|E|5|9.5|11|791|5.8|2798,698,2679,1480
S Oxford St|Lafayette Av|Dekalb Av|E|5|9.5|11|626|6|3053,820,2959,1439
S Oxford St|Lafayette Av|Dekalb Av|W|4|9.5|11|728|6|3030,747,2922,1467
Cumberland St|Dekalb Av|Lafayette Av|E|5|9.5|11|590|5.8|3232,1443,3301,879
Cumberland St|Dekalb Av|Lafayette Av|W|4|9.5|11|695|5.9|3195,1459,3300,772
Carlton Av|Dekalb Av|Willoughby Av|E|5|11.5|13|619|3.9|3478,1619,3384,2231
Carlton Av|Dekalb Av|Willoughby Av|W|4|11.5|13|644|4|3452,1565,3356,2201
Carlton Av|Lafayette Av|Dekalb Av|E|5|9.5|11|70|5.4|3590,880,3579,949
Carlton Av|Lafayette Av|Dekalb Av|W|4|9.5|11|594|5.3|3560,860,3470,1447
Carlton Av|Willoughby Av|Myrtle Av|E|5|11.5|13|194|4.3|3361,2386,3332,2578
Carlton Av|Willoughby Av|Myrtle Av|W|4|11.5|13|275|4.3|3338,2327,3296,2599
Adelphi St|Dekalb Av|Lafayette Av|E|5|9.5|11|556|4.3|3782,1414,3865,864
Adelphi St|Dekalb Av|Lafayette Av|W|4|9.5|11|121|4.3|3747,1430,3766,1310
Adelphi St|Myrtle Av|Willoughby Av|E|5|11.5|13|366|4.6|3586,2705,3641,2343
Adelphi St|Myrtle Av|Willoughby Av|W|4|11.5|13|294|4.6|3544,2761,3580,2633;3580,2526,3602,2384
Adelphi St|Willoughby Av|Dekalb Av|E|5|11.5|13|418|3.6|3700,1962,3762,1549
Adelphi St|Willoughby Av|Dekalb Av|W|4|11.5|13|520|3.7|3637,2148,3715,1634
Clermont Av|Dekalb Av|Lafayette Av|W|5|9.5|11|503|4|4023,1415,4099,917
Clermont Av|Lafayette Av|Dekalb Av|E|4|9.5|11|540|4|4142,909,4060,1443
Clermont Av|Dekalb Av|Willoughby Av|E|4|11.5|13|520|3.5|4034,1617,3938,2104
Clermont Av|Willoughby Av|Dekalb Av|W|5|11.5|13|461|3.4|3950,2026,4019,1570
Clermont Av|Myrtle Av|Willoughby Av|W|5|11.5|13|432|5.2|3834,2795,3857,2513;3866,2447,3890,2283
Clermont Av|Willoughby Av|Myrtle Av|E|4|11.5|13|411|5.3|3928,2312,3894,2540;3889,2571,3881,2623;3876,2653,3857,2781
Vanderbilt Av|Dekalb Av|Lafayette Av|W|4|9.5|11|473|4.8|4309,1393,4380,926
Vanderbilt Av|Lafayette Av|Dekalb Av|E|5|9.5|11|393|4.4|4415,970,4356,1358
Vanderbilt Av|Dekalb Av|Willoughby Av|E|5|11.5|13|555|3.8|4312,1504,4261,1988;4240,2118,4209,2183
Vanderbilt Av|Willoughby Av|Dekalb Av|W|4|11.5|13|490|3.7|4204,2083,4278,1599
Vanderbilt Av|Myrtle Av|Willoughby Av|W|4|11.5|13|377|5.7|4119,2647,4176,2274
Vanderbilt Av|Willoughby Av|Myrtle Av|E|5|11.5|13|346|6|4198,2395,4147,2737
Clinton Av|Myrtle Av|Willoughby Av|W|5|11.5|13|448|6.2|4393,2713,4461,2270
Clinton Av|Willoughby Av|Myrtle Av|E|4|11.5|13|368|6.2|4498,2282,4442,2645
Willoughby Av|Washington Park|Carlton Av|N|4|11.5|13|183|4|3135,2299,3318,2293
Willoughby Av|Washington Park|Carlton Av|S|5|11.5|13|149|4|3150,2271,3298,2264
Willoughby Av|Carlton Av|Adelphi St|N|4|11.5|13|104|4.1|3395,2288,3498,2282
Willoughby Av|Carlton Av|Adelphi St|S|5|11.5|13|196|4.1|3396,2258,3592,2249
Willoughby Av|Adelphi St|Clermont Av|N|4|11.5|13|130|4.3|3712,2272,3842,2265
Willoughby Av|Clermont Av|Vanderbilt Av|N|4|11.5|13|213|4.8|3958,2260,4170,2251
Willoughby Av|Clermont Av|Vanderbilt Av|S|5|11.5|13|174|4.7|3978,2229,4152,2221
Willoughby Av|Vanderbilt Av|Clinton Av|N|4|11.5|13|94|5.2|4291,2243,4385,2238
Willoughby Av|Vanderbilt Av|Clinton Av|S|5|11.5|13|211|5|4240,2217,4451,2207
Lafayette Av|Fulton St|S Portland Av|S|2|11.5|13|172|5.7|2664,621,2790,639
Lafayette Av|S Portland Av|S Oxford St|S|2|11.5|13|92|6.2|2929,643,3020,656
Lafayette Av|S Oxford St|Cumberland St|N|1|11.5|13|121|6.3|3140,714,3259,732
Lafayette Av|S Oxford St|Cumberland St|S|2|11.5|13|90|6.2|3160,677,3249,691
Lafayette Av|Cumberland St|Carlton Av|N|1|11.5|13|129|5.7|3395,753,3509,750
Lafayette Av|Cumberland St|Carlton Av|S|2|11.5|13|128|5.6|3408,716,3535,734
Lafayette Av|Carlton Av|Adelphi St|N|1|11.5|13|85|5|3636,790,3720,802
Lafayette Av|Adelphi St|Clermont Av|N|1|11.5|13|110|4.2|3940,835,4035,829
Lafayette Av|Clermont Av|Vanderbilt Av|N|1|11.5|13|81|4.5|4189,873,4269,885
State St|Hoyt St|Bond St|N|1|8.5|10|478||-499,1086,-73,868
State St|Hoyt St|Bond St|S|2|8.5|10|527||-460,1048,9,809
State St|Bond St|Nevins St|N|1|9.5|11|70||388,615,451,583
State St|Bond St|Nevins St|S|2|9.5|11|344||93,766,448,569
State St|Nevins St|3 Av|N|1|9.5|11|499||753,446,1198,219
State St|Nevins St|3 Av|S|2|9.5|11|396||741,419,1094,239
State St|3 Av|Flatbush Av|S|2|9.5|11|464||1270,165,1698,-69`;
// Street cleaning is off on these dates (NYC DOT 2027 calendar). Update once a year.
const CLEANING_OFF="2027-01-01 2027-01-06 2027-01-18 2027-02-05 2027-02-06 2027-02-07 2027-02-10 2027-02-12 2027-02-15 2027-03-09 2027-03-10 2027-03-23 2027-03-25 2027-03-26 2027-03-28 2027-04-22 2027-04-23 2027-04-28 2027-04-29 2027-04-30 2027-05-06 2027-05-16 2027-05-17 2027-05-31 2027-06-11 2027-06-12 2027-06-18 2027-06-19 2027-07-04 2027-07-05 2027-08-12 2027-08-15 2027-09-06 2027-10-02 2027-10-03 2027-10-11 2027-10-16 2027-10-17 2027-10-23 2027-10-24 2027-10-28 2027-11-01 2027-11-02 2027-11-11 2027-11-25 2027-12-08 2027-12-24 2027-12-25 2027-12-31".split(' ');
// Major legal holidays: meters are off too.
const METERS_OFF='2027-01-01 2027-05-31 2027-07-04 2027-07-05 2027-09-06 2027-11-25 2027-12-24 2027-12-25 2027-12-31'.split(' ');
const asKey=s=>{const [y,m,d]=s.split('-').map(Number);return y+'-'+(m-1)+'-'+d};
const OFFDAYS=Object.fromEntries(CLEANING_OFF.map(s=>[asKey(s),1])),NOPAY=Object.fromEntries(METERS_OFF.map(s=>[asKey(s),1]));
// meters: street|from|to|side|starts|ends|hour limit|ParkNYC zone|rate|cleaning days|from|to|curb feet|runs. Always Mon to Sat.
const METERS=`Duffield St|Willoughby St|Fulton St|W|9|19|2|300040|A|135|0|3|347|74,2357,72,2296;67,2146,71,1880
Duffield St|Willoughby St|Fulton St|E|9|19|2|342532|A|246|0|3|293|90,2405,81,2150;79,2115,78,2077
Willoughby St|Ashland Pl|Fleet St|S|8|22|6|300108|S|123456|7.5|8|288|1553,2364,1332,2374;1213,2380,1146,2383
Ashland Pl|Willoughby St|Dekalb Av|W|9|22|6|331372|S|123456|8|8.5|397|1605,2214,1652,1819
Willoughby St|Duffield St|Bridge St|S|9|19|2|300586|A|246|0|3|114|16,2424,-98,2430
Willoughby St|Bridge St|Lawrence St|S|9|19|2|342641|A|246|0|3|118|-259,2438,-377,2443
Bridge St|Willoughby St|Fulton St|E|9|19|2|300038|A|246|0|3|81|-178,2218,-165,2128
Bridge St|Willoughby St|Fulton St|W|9|19|2|342644|A|135|0|3|154|-192,2216,-184,2078
Lawrence St|Fulton St|Willoughby St|E|9|19|2|342642|A|246|0|3|176|-452,2240,-430,2425
Lawrence St|Fulton St|Willoughby St|W|9|19|2|300318|A|135|0|3|279|-471,2117,-460,2396
Dekalb Av|Ashland Pl|Flatbush Av|N|9|19|2|300105|C|135|0|3|282|1362,1638,1081,1652
Dekalb Av|Flatbush Av|Bond St|N|8|19|2|300566|A|135|0|3|50|755,1645,705,1648
Myrtle Av|Fleet Pl|Ashland Pl|S|8|19|2|300338|C|123456|7.5|8|311|979,2959,1290,2945
Myrtle Av|Carlton Av|Adelphi St|N|8.5|19|2|336186|B|123456|8|8.5|117|3504,2856,3387,2862
Myrtle Av|Adelphi St|Clermont Av|S|8|19|2|306660|B|123456|7.5|8|104|3643,2828,3762,2803
Myrtle Av|Adelphi St|Clermont Av|N|8.5|19|2|332481|B|123456|8|8.5|146|3753,2822,3593,2851
Myrtle Av|Clermont Av|Vanderbilt Av|S|8|19|2|333892|B|123456|7.5|8|113|3917,2794,4030,2789
Myrtle Av|Clermont Av|Vanderbilt Av|N|8.5|19|2|300993|B|123456|8|8.5|66|3980,2833,3914,2835
Myrtle Av|Vanderbilt Av|Clinton Av|S|8|19|2|334872|B|123456|7.5|8|98|4250,2778,4327,2801
Lafayette Av|Fulton St|S Elliott Pl|N|9|19|2|330308|C|135|0|3|85|2407,606,2491,616
Schermerhorn St|Bond St|Nevins St|S|8|19|2|309809|A|135|0|3|289|302,940,393,893;500,839,562,807;591,765,713,730
Schermerhorn St|Nevins St|3 Av|N|8|19|2|333012|A|246|0|3|385|857,660,1209,503
Schermerhorn St|Nevins St|3 Av|S|8|19|2|311077|A|135|0|3|438|856,661,1047,539;1068,532,1276,439`;
const RATE={A:[2.5,5,'$2.50 first hour, $5 second'],B:[2,3,'$2 first hour, $3 second'],C:[1.5,2.5,'$1.50 first hour, $2.50 second'],S:[1.5,1.5,'$1.50 an hour']};
