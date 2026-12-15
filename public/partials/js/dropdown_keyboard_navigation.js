jQuery(document).ready(function($) {
	var labels = (window._da11y && window._da11y.accessibility_labels) || {
		submenu: 'submenu'
	};
	labels.submenu = labels.submenu || 'submenu';

	if($('.menu-item-has-children > a').length ) {
		$('.menu-item-has-children > a').addClass('da11y-submenu');
		$('.menu-item-has-children > a').attr({
			'aria-expanded': 'false',
			'aria-haspopup': 'true'
		});
	}

	function setMenuExpanded($menuItem, expanded) {
		$menuItem.children('.da11y-submenu').attr('aria-expanded', expanded ? 'true' : 'false');
		$menuItem.children('.da11y-dropdown-toggle').attr('aria-expanded', expanded ? 'true' : 'false');
		$menuItem.toggleClass('et-hover', expanded);
		$menuItem.children('.sub-menu').toggleClass('da11y-submenu-show', expanded);
	}

	function closeSiblingMenus($menuItem) {
		$menuItem.siblings('.menu-item-has-children').each(function() {
			setMenuExpanded($(this), false);
		});
	}

	function getMenuBranch($menuItem) {
		return $menuItem.parents('.menu-item-has-children').add($menuItem.filter('.menu-item-has-children'));
	}

	function closeMenuBranch($menuItem) {
		$menuItem.find('.menu-item-has-children').add($menuItem.filter('.menu-item-has-children')).each(function() {
			setMenuExpanded($(this), false);
		});
	}

	function closeMenusOutside($menuItem) {
		$('.menu-item-has-children').not(getMenuBranch($menuItem)).each(function() {
			setMenuExpanded($(this), false);
		});
	}

	function addDropdownButtons() {
		if ($(window).width() <= 980) {
			return;
		}

		$('header li.menu-item.menu-item-has-children > a:not(.et_mobile_menu a), .et_pb_menu li.menu-item.menu-item-has-children > a:not(.et_mobile_menu a)').each(function() {
			var $link = $(this);
			var $menuItem = $link.parent();
			var label = $.trim($link.text()) || labels.submenu;

			if ($menuItem.children('.da11y-dropdown-toggle').length) {
				return;
			}

			$link.after($('<button/>', {
				type: 'button',
				class: 'da11y-dropdown-toggle',
				'aria-expanded': 'false',
				'aria-haspopup': 'true',
				'aria-label': label + ': ' + labels.submenu
			}));
		});
	}

	addDropdownButtons();

	function getUniquePanelId($panel, index) {
		var panelId = $panel.attr('id');
		var suffix = index;

		if (panelId) {
			return panelId;
		}

		do {
			panelId = 'da11y-divi-dropdown-panel-' + suffix;
			suffix++;
		} while (document.getElementById(panelId));

		$panel.attr('id', panelId);
		return panelId;
	}

	function updateModuleDropdownState($trigger, $panel) {
		$trigger.attr('aria-expanded', $panel.hasClass('et_pb_dropdown_hidden') ? 'false' : 'true');
	}

	function triggerModuleDropdownMouseEvent($group, eventName) {
		$group.get(0).dispatchEvent(new window.MouseEvent(eventName, {
			relatedTarget: eventName === 'mouseleave' ? document.body : null
		}));
	}

	function addDiviDropdownModuleSupport() {
		var panelIndex = 1;

		$('.et_pb_group > .et_pb_dropdown').each(function() {
			var $panel = $(this);
			var $group = $panel.parent('.et_pb_group');
			var $trigger = $panel.prev();
			var interactiveSelector = 'a, button, input, select, textarea, [tabindex], [contenteditable="true"]';
			var label = $.trim($trigger.text());

			if (
				!$group.length ||
				!$trigger.length ||
				!label ||
				$trigger.is(interactiveSelector) ||
				$trigger.find(interactiveSelector).length ||
				$trigger.hasClass('da11y-divi-dropdown-trigger')
			) {
				return;
			}

			var panelId = getUniquePanelId($panel, panelIndex++);
			var returningFocus = false;
			$trigger.addClass('da11y-divi-dropdown-trigger').attr({
				role: 'button',
				tabindex: 0,
				'aria-expanded': 'false',
				'aria-controls': panelId
			});
			$panel.addClass('da11y-divi-dropdown-panel');
			updateModuleDropdownState($trigger, $panel);

			var panelObserver = new MutationObserver(function() {
				updateModuleDropdownState($trigger, $panel);
			});
			panelObserver.observe($panel.get(0), {
				attributes: true,
				attributeFilter: ['class']
			});

			$trigger.on('click', function() {
				window.setTimeout(function() {
					updateModuleDropdownState($trigger, $panel);
				}, 0);
			});

			$trigger.on('focusin', function() {
				if (!returningFocus && $panel.attr('data-show-dropdown-on') === 'hover') {
					triggerModuleDropdownMouseEvent($group, 'mouseenter');
					updateModuleDropdownState($trigger, $panel);
				}
			});

			$group.on('focusout', function(event) {
				if (
					$panel.attr('data-show-dropdown-on') === 'hover' &&
					event.relatedTarget &&
					!$group.get(0).contains(event.relatedTarget)
				) {
					triggerModuleDropdownMouseEvent($group, 'mouseleave');
					updateModuleDropdownState($trigger, $panel);
				}
			});

			function setDropdownOpen(open) {
				if (open === !$panel.hasClass('et_pb_dropdown_hidden')) {
					return;
				}
				if ($panel.attr('data-show-dropdown-on') === 'hover') {
					triggerModuleDropdownMouseEvent($group, open ? 'mouseenter' : 'mouseleave');
				} else {
					$trigger.trigger('click');
				}
				updateModuleDropdownState($trigger, $panel);
			}

			$trigger.on('keydown', function(event) {
				if (event.which === 13 || event.which === 40 || event.which === 32) {
					event.preventDefault();
					if (event.originalEvent && event.originalEvent.repeat) {
						return;
					}
					if (event.which === 13) {
						setDropdownOpen($panel.hasClass('et_pb_dropdown_hidden'));
					} else if (event.which === 40) {
						setDropdownOpen(true);
						$panel.find('a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]')
							.filter(':visible').filter(function() {
								return this.tabIndex >= 0 && !$(this).is(':disabled') && !$(this).closest('[inert], [aria-hidden="true"]').length;
							}).first().trigger('focus');
					}
				}
			});

			$trigger.on('keyup', function(event) {
				if (event.which === 32) {
					event.preventDefault();
					setDropdownOpen($panel.hasClass('et_pb_dropdown_hidden'));
				}
			});

			$trigger.add($panel).on('keydown', function(event) {
				if (event.which !== 27 || event.isDefaultPrevented() || $panel.hasClass('et_pb_dropdown_hidden')) {
					return;
				}

				event.preventDefault();
				event.stopPropagation();
				returningFocus = true;
				setDropdownOpen(false);
				$trigger.trigger('focus');
				returningFocus = false;
			});
		});
	}

	addDiviDropdownModuleSupport();

	$(document).on('mouseenter', '.menu-item.menu-item-has-children', function() {
		$(this).children('.da11y-dropdown-toggle, .da11y-submenu').attr('aria-expanded', 'true');
	});

	$(document).on('mouseleave', '.menu-item.menu-item-has-children', function() {
		$(this).children('.da11y-dropdown-toggle, .da11y-submenu').attr('aria-expanded', 'false');
	});

	$(document).on('click keydown', '.da11y-dropdown-toggle', function(event) {
		if ('keydown' === event.type && event.which !== 13 && event.which !== 32) {
			return;
		}

		var $button = $(this);
		var $menuItem = $button.parent('.menu-item-has-children');
		var isExpanded = 'true' === $button.attr('aria-expanded');

		event.preventDefault();
		closeSiblingMenus($menuItem);
		setMenuExpanded($menuItem, !isExpanded);
	});

	$(document).on('focusin', '.menu-item a, .da11y-dropdown-toggle', function() {
		var menuItem = $(this).closest('.menu-item');
		var menuParents = getMenuBranch(menuItem);

		if (!menuItem.length) {
			return;
		}

		closeMenusOutside(menuItem);

		menuParents.each(function() {
			setMenuExpanded($(this), true);
		});
	});

	$(document).on('focusout', '.menu-item-has-children', function() {
		var menuItem = $(this);

		setTimeout(function() {
			if (!menuItem[0].contains(document.activeElement)) {
				closeMenuBranch(menuItem);
			}
		}, 0);
	});

	$('.menu-item-has-children a').keyup(function(event) {
		if (event.keyCode === 27) {
			var menuParent = $(this).parents('.menu-item-has-children').last();
			if(menuParent.length) {
				menuParent.children('a').focus();
				menuParent.find('.menu-item-has-children').addBack().each(function() {
					setMenuExpanded($(this), false);
				});
			}
		}
	});

	/**
	 * Generate search form styles.
	 *
	 * @since Divi v3.0.23
	 */
	function et_set_search_form_css() {
		const search_container = $('.et_search_form_container');
		const body = $('body');
		if (search_container.hasClass('et_pb_search_visible')) {
			const header_height = $('#main-header').innerHeight();
			const menu_width = $('#top-menu').width();
			const font_size = $('#top-menu li a').css('font-size');
			search_container.css({ height: header_height + 'px' });
			search_container.find('input').css('font-size', font_size);
			if (!body.hasClass('et_header_style_left')) {
				search_container.css('max-width', menu_width + 60);
			} else {
				search_container.find('form').css('max-width', menu_width + 60);
			}
		}
	}

	/**
	 * Show the search.
	 *
	 * @since Divi v3.0.23
	 */
	function show_search() {
		const search_container = $('.et_search_form_container');
		if (search_container.hasClass('et_pb_is_animating')) {
			return;
		}
		$('.et_menu_container').removeClass('et_pb_menu_visible et_pb_no_animation').addClass('et_pb_menu_hidden');
		search_container.removeClass('et_pb_search_form_hidden et_pb_no_animation').addClass('et_pb_search_visible et_pb_is_animating');
		setTimeout(function () {
			$('.et_menu_container').addClass('et_pb_no_animation');
			search_container.addClass('et_pb_no_animation').removeClass('et_pb_is_animating');
		}, 1000);
		search_container.find('input').focus();
		et_set_search_form_css();
	}

	/**
	 * Hide the search.
	 *
	 * @since Divi v3.0.23
	 */
	function hide_search() {
		if ($('.et_search_form_container').hasClass('et_pb_is_animating')) {
			return;
		}
		$('.et_menu_container').removeClass('et_pb_menu_hidden et_pb_no_animation').addClass('et_pb_menu_visible');
		$('.et_search_form_container').removeClass('et_pb_search_visible et_pb_no_animation').addClass('et_pb_search_form_hidden et_pb_is_animating');
		setTimeout(function () {
			$('.et_menu_container').addClass('et_pb_no_animation');
			$('.et_search_form_container').addClass('et_pb_no_animation').removeClass('et_pb_is_animating');
		}, 1000);
	}

	$(document)
		.off('focusin.da11ySearch focusout.da11ySearch', '.et-search-field')
		.on('focusin.da11ySearch', '.et-search-field', function () {
			show_search();
		})
		.on('focusout.da11ySearch', '.et-search-field', function () {
			hide_search();
		});

});
