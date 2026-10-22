/** Show User Gender **/

// Show the gender of users
// [[en:w:User:BrandonXLF/ShowUserGender]]
// By [[en:w:User:BrandonXLF]]

window.SHOW_USER_GENDER = $.extend({
	male: ' [he]',
	female: ' [she]',
	unknown: ' [they]',
}, window.SHOW_USER_GENDER);

mw.hook('wikipage.content').add(function(content) {
	var USER_NS = mw.config.get('wgFormattedNamespaces')[2] + ':',
		invalidSelectors = [
			'.external',
			// History pages
			'.mw-nextlink',
			'.mw-lastlink',
			'.mw-numlink',
			'[class*="mw-history-histlinks-"]',
			'.mw-changeslist-date',
			'.mw-history-undo > a',
			'.mw-rollback-link > a',
			// Talk pages
			'.ext-discussiontools-init-timestamplink'
		];

	function getPageName(el) {
		return decodeURIComponent(el.href).match(/^.*\/(.*?)$/)[1].replace(/_/g, ' ').match(/(index\.php\?title=|)([^&]*).*?/)[2];
	}

	var elements = content.find('a')
			.not(invalidSelectors.join(', '))
			.filter(function() {
				return this.href;
			})
			.map(function() {
				const rawTitle = getPageName(this);

				return {
					rawTitle: rawTitle,
					user: rawTitle.substring(USER_NS.length),
					el: this
				};
			})
			.toArray()
			.filter(function(obj) {
				return obj.rawTitle.startsWith(USER_NS);
			}),
		uniqueUsers = elements
			.map(function(obj) {
				return obj.user;
			})
			.filter(function(val, i, a) {
				return i === a.indexOf(val);
			}),
		genders = {},
		requests = 0,
		done = 0;

	for (var i = 0; i < uniqueUsers.length; i += 50) {
		var reqUsers = uniqueUsers.slice(i, i + 50);
		requests++;

		new mw.Api().get({
			action: 'query',
			list: 'users',
			usprop: 'gender',
			ususers: reqUsers.join('|')
		}).then(function(res) {
			var i;
			done++;
			res = res.query.users;

			for (i = 0; i < res.length; i++) {
				genders[res[i].name] = res[i].gender;
			}

			if (requests == done) {
				for (i = 0; i < elements.length; i++) {
					$(elements[i].el).after(window.SHOW_USER_GENDER[genders[elements[i].user] || 'unknown']);
				}
			}
		});
	}
});